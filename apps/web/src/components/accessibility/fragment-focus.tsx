"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function focusCurrentFragment() {
  if (!window.location.hash) {
    return;
  }

  let fragmentId: string;

  try {
    fragmentId = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }

  const target = document.getElementById(fragmentId);

  if (target instanceof HTMLElement && target.hasAttribute("data-fragment-focus")) {
    target.focus({ preventScroll: true });
  }
}

export function FragmentFocus() {
  const pathname = usePathname();

  useEffect(() => {
    const frame = window.requestAnimationFrame(focusCurrentFragment);
    window.addEventListener("hashchange", focusCurrentFragment);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", focusCurrentFragment);
    };
  }, [pathname]);

  return null;
}
