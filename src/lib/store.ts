"use client";

import { useSyncExternalStore } from "react";
import { VIP_TIERS } from "./data";
import { addDays, dayKey } from "./format";

/*
 * Demo account store persisted in localStorage.
 * Replace the action bodies with calls to the real member API.
 */

export type SpinRecord = { day: string; prizeId: string };

export type Member = {
  phone: string;
  balance: number;
  turnover: number;
  referralCode: string;
  invited: number;
  commissionMonth: number;
  checkin: { streak: number; lastClaimDay: string | null };
  spin: SpinRecord | null;
};

export type AppState = {
  member: Member | null;
  guestSpin: SpinRecord | null;
};

const STORAGE_KEY = "pk-state-v1";
const SERVER_STATE: AppState = { member: null, guestSpin: null };

let state: AppState = SERVER_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SERVER_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { member: parsed.member ?? null, guestSpin: parsed.guestSpin ?? null };
  } catch {
    return SERVER_STATE;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function commit(next: AppState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked or full: keep the session in memory only.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    state = readStorage();
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  if (!loaded) {
    loaded = true;
    state = readStorage();
  }
  return state;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

export function useAppState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function tierIndexFor(turnover: number) {
  let index = 0;
  VIP_TIERS.forEach((tier, i) => {
    if (turnover >= tier.min) index = i;
  });
  return index;
}

const referralCodeFor = (phone: string) => `PK${phone.slice(-4)}`;

export type CheckinView = {
  /** index (0-6) of the tile that is today's reward */
  todayIndex: number;
  claimedToday: boolean;
  /** how many tiles in the current cycle are already claimed */
  claimedCount: number;
};

export function checkinView(
  checkin: Member["checkin"] | null,
  today: string | null,
  yesterday: string | null,
  cycle: number,
): CheckinView {
  if (!checkin || !today) return { todayIndex: 0, claimedToday: false, claimedCount: 0 };
  const { streak, lastClaimDay } = checkin;
  if (lastClaimDay === today && streak > 0) {
    const index = (streak - 1) % cycle;
    return { todayIndex: index, claimedToday: true, claimedCount: index + 1 };
  }
  if (lastClaimDay === yesterday) {
    const index = streak % cycle;
    return { todayIndex: index, claimedToday: false, claimedCount: index };
  }
  return { todayIndex: 0, claimedToday: false, claimedCount: 0 };
}

export const appActions = {
  /** Demo: any valid phone signs in to a sample account with history. */
  signIn(phone: string) {
    const yesterday = dayKey(addDays(new Date(), -1));
    commit({
      ...state,
      member: {
        phone,
        balance: 1250,
        turnover: 64_200,
        referralCode: referralCodeFor(phone),
        invited: 3,
        commissionMonth: 245.5,
        checkin: { streak: 2, lastClaimDay: yesterday },
        spin: null,
      },
    });
  },

  register(phone: string) {
    commit({
      ...state,
      member: {
        phone,
        balance: 0,
        turnover: 0,
        referralCode: referralCodeFor(phone),
        invited: 0,
        commissionMonth: 0,
        checkin: { streak: 0, lastClaimDay: null },
        spin: null,
      },
    });
  },

  signOut() {
    commit({ ...state, member: null });
  },

  recordSpin(record: SpinRecord, credit: number) {
    const member = state.member;
    if (member) {
      commit({ ...state, member: { ...member, balance: member.balance + credit, spin: record } });
    } else {
      commit({ ...state, guestSpin: record });
    }
  },

  claimCheckin(today: string, yesterday: string, reward: number) {
    const member = state.member;
    if (!member || member.checkin.lastClaimDay === today) return;
    const continuing = member.checkin.lastClaimDay === yesterday;
    const streak = (continuing ? member.checkin.streak : 0) + 1;
    commit({
      ...state,
      member: {
        ...member,
        balance: member.balance + reward,
        checkin: { streak, lastClaimDay: today },
      },
    });
  },
};
