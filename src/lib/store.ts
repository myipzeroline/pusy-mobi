"use client";

import { useSyncExternalStore } from "react";
import type { MemberState } from "@/server/member";

/*
 * The signed-in member, as the server says (GET /api/me), shared by every screen. Server actions
 * return the member's fresh state, which replaces this one; `refreshMember()` asks again.
 */

export type Member = MemberState;

export type AppState = {
  member: Member | null;
  /** false until the first answer from the server */
  loaded: boolean;
};

const SERVER_STATE: AppState = { member: null, loaded: false };

let state: AppState = SERVER_STATE;
let started = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function set(next: AppState) {
  state = next;
  emit();
}

let inFlight: Promise<void> | null = null;

/** Ask the server who is signed in (and their balances) again. */
export function refreshMember(): Promise<void> {
  inFlight ??= fetch("/api/me", { cache: "no-store", credentials: "same-origin" })
    .then((res) => (res.ok ? (res.json() as Promise<{ member: Member | null }>) : Promise.reject(new Error(String(res.status)))))
    .then((body) => set({ member: body.member, loaded: true }))
    .catch(() => set({ ...state, loaded: true }))
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void refreshMember();
  }
  // Balances move while the member plays in the app: read them again when they come back.
  const onVisible = () => {
    if (document.visibilityState === "visible" && state.member) void refreshMember();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    listeners.delete(listener);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => SERVER_STATE;

export function useAppState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Put the member state an action returned in place (null after signing out). */
export function setMember(member: Member | null | undefined) {
  if (member === undefined) return;
  set({ member, loaded: true });
}

/** Everything the member holds, in satang: the game credit's worth plus what waits in the website wallet. */
export const totalBalance = (m: Member) => (m.gameBalance ?? 0) + m.siteBalance;
