"use client";

import { useEffect } from "react";

/**
 * Keeps the browser chrome (status bar / address bar tint) in sync with the
 * in-app theme.
 *
 * - Chrome, Brave, Android and iOS 15-18 Safari read <meta name="theme-color">.
 *   Its `media="(prefers-color-scheme)"` variants follow the OS setting, NOT
 *   the in-app toggle, so we write one value from the real page background.
 * - iOS 26 Safari ignores that meta tag and samples html/body background
 *   instead (see the CSS in the message), so this component is for the rest.
 */
function syncThemeColor() {
  const color = getComputedStyle(document.body).backgroundColor;

  if (!color || color === "rgba(0, 0, 0, 0)" || color === "transparent") {
    return;
  }

  const metas = document.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );

  if (metas.length === 0) {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    document.head.appendChild(meta);
    return;
  }

  metas.forEach((meta) => {
    meta.removeAttribute("media");
    meta.setAttribute("content", color);
  });
}

export default function ThemeColorSync() {
  useEffect(() => {
    let frame = 0;

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncThemeColor);
    };

    schedule();

    const observer = new MutationObserver(schedule);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });

    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", schedule);
    document.body.addEventListener("transitionend", schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pageshow", schedule);
      document.removeEventListener("visibilitychange", schedule);
      document.body.removeEventListener("transitionend", schedule);
    };
  }, []);

  return null;
}