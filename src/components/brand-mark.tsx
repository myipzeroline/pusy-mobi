"use client";

import { imageSrc } from "@/lib/media-ref";
import { useSiteInfo } from "@/lib/site-info";

/**
 * The site's logo as staff set it on the back office's branding page: the uploaded logo, the name
 * beside it (unless the logo already spells it), or the built-in pussykh wordmark.
 */
export function BrandMark({ logoClassName = "h-8" }: { logoClassName?: string }) {
  const brand = useSiteInfo()?.brand;
  const logo = imageSrc(brand?.logo, 480);
  const name = brand?.name;
  return (
    <span className="inline-flex items-center gap-2">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className={`${logoClassName} w-auto max-w-44 object-contain`} />
      ) : null}
      {logo && brand?.hideName ? null : name ? (
        <span>{name}</span>
      ) : logo ? null : (
        <span>
          pussy<span className="kh">kh</span>
        </span>
      )}
    </span>
  );
}
