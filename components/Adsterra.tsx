"use client";

import { useEffect, useRef, useState } from "react";

// Adsterra units for howlonguntill.site (all Active in the dashboard as
// of 2026-12-03; website ID 6248501; keys copied verbatim from each
// unit's GET CODE view):
//   468x60      32628848  e4c0d180ef4dd60ebe1e0c1bbd3b3ec2
//   320x50      32628858  fbff1e668b53fdced037957cc9438d2b
//   300x250     32628864  2f2461e6116073b72eb4dc2231352fa0
//   160x300     32628872  d69d5a5d9a2bd73f61ae38b3fb3b500a
//   160x600     32628879  56ed5dda56846137e4ac4af47d2c3d46
//   728x90      32628883  f74439bff345be6a496cf8735a044a98
//   Native      32628886  container-e01d24664c59d05bc933360e405f33a8
//   Social Bar  32628918  https://bauval.org/14/2df67fe8440416737c9ee39486f96754
//   Popunder    32628920  https://abscloud.org/1/f123ccb566bcbcf594b8197bb67fa7b9
//
// All banner units share one global atOptions, so they must load strictly
// one after another (bannerQueue) — otherwise a later unit overwrites
// atOptions before an earlier script has read it. If a slot stays empty
// after 6s (blocked / no-fill) it collapses, so no bare "ADVERTISEMENT"
// label is left behind. Wide banners skip loading entirely on narrow
// screens (minWidth) so they can never overflow the page.

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
    __hlAdsterraLoaded?: Record<string, boolean>;
    __hlAdsterraNativeLoaded?: boolean;
    __hlAdsterraSocialBarLoaded?: boolean;
    __hlAdsterraPopunderLoaded?: boolean;
  }
}

let bannerQueue: Promise<void> = Promise.resolve();

function queueBannerAd(slot: HTMLElement | null, key: string, width: number, height: number) {
  bannerQueue = bannerQueue.then(
    () =>
      new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (!done) {
            done = true;
            resolve();
          }
        };
        window.atOptions = { key, format: "iframe", height, width, params: {} };
        const s = document.createElement("script");
        s.src = `https://bauval.org/22/${key}`;
        s.onload = finish;
        s.onerror = finish;
        window.setTimeout(finish, 8000);
        if (slot) slot.appendChild(s);
        else document.body.appendChild(s);
      })
  );
  return bannerQueue;
}

function collapseIfEmpty(slot: HTMLElement | null) {
  window.setTimeout(() => {
    if (!slot) return;
    const creative = slot.querySelector("iframe, ins, img");
    if (!creative) slot.classList.add("is-empty");
  }, 6000);
}

function AdsterraBanner({
  adKey,
  width,
  height,
  minWidth,
}: {
  adKey: string;
  width: number;
  height: number;
  minWidth?: number;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [tooNarrow, setTooNarrow] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    collapseIfEmpty(slot);
    if (minWidth && window.innerWidth < minWidth) {
      setTooNarrow(true);
      return;
    }
    window.__hlAdsterraLoaded = window.__hlAdsterraLoaded || {};
    if (window.__hlAdsterraLoaded[adKey]) return;
    window.__hlAdsterraLoaded[adKey] = true;
    queueBannerAd(slot, adKey, width, height);
  }, [adKey, width, height, minWidth]);

  if (tooNarrow) return null;

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
    </div>
  );
}

export function AdsterraBanner320() {
  return <AdsterraBanner adKey="fbff1e668b53fdced037957cc9438d2b" width={320} height={50} />;
}

export function AdsterraBanner468() {
  return <AdsterraBanner adKey="e4c0d180ef4dd60ebe1e0c1bbd3b3ec2" width={468} height={60} minWidth={500} />;
}

export function AdsterraBanner300() {
  return <AdsterraBanner adKey="2f2461e6116073b72eb4dc2231352fa0" width={300} height={250} />;
}

export function AdsterraBanner728() {
  return <AdsterraBanner adKey="f74439bff345be6a496cf8735a044a98" width={728} height={90} minWidth={768} />;
}

export function AdsterraBanner160x300() {
  return <AdsterraBanner adKey="d69d5a5d9a2bd73f61ae38b3fb3b500a" width={160} height={300} />;
}

export function AdsterraBanner160x600() {
  return <AdsterraBanner adKey="56ed5dda56846137e4ac4af47d2c3d46" width={160} height={600} />;
}

/** Adsterra Native Banner (dashboard unit 32628886). Renders into its own container. */
export function AdsterraNative() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    // Native creatives render as plain divs inside the container, so the
    // collapse check looks for any child there instead of an iframe.
    window.setTimeout(() => {
      if (!slot) return;
      const container = slot.querySelector("#container-e01d24664c59d05bc933360e405f33a8");
      if (container && container.children.length === 0) slot.classList.add("is-empty");
    }, 6000);
    if (window.__hlAdsterraNativeLoaded) return;
    window.__hlAdsterraNativeLoaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.setAttribute("fetchpriority", "high");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://bauval.org/21/e01d24664c59d05bc933360e405f33a8";
    if (slot) slot.appendChild(s);
  }, []);

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
      <div id="container-e01d24664c59d05bc933360e405f33a8" />
    </div>
  );
}

/** Adsterra Social Bar (dashboard unit 32628918). Overlay format — loads
 * site-wide once from the root layout; no visible slot. */
export function AdsterraSocialBar() {
  useEffect(() => {
    if (window.__hlAdsterraSocialBarLoaded) return;
    window.__hlAdsterraSocialBarLoaded = true;
    const s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://bauval.org/14/2df67fe8440416737c9ee39486f96754";
    document.body.appendChild(s);
  }, []);
  return null;
}

/** Adsterra Popunder (dashboard unit 32628920, abscloud). Loads site-wide
 * once from the root layout. This site has no popup banner, so no
 * deferral is needed (unlike goldratetoday.live). */
export function AdsterraPopunder() {
  useEffect(() => {
    if (window.__hlAdsterraPopunderLoaded) return;
    window.__hlAdsterraPopunderLoaded = true;
    const s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://abscloud.org/1/f123ccb566bcbcf594b8197bb67fa7b9";
    document.body.appendChild(s);
  }, []);
  return null;
}
