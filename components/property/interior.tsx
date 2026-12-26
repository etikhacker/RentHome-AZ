"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/dictionary";
import { discovery } from "@/lib/i18n/discovery";

const shots = [
  "1600607687939-ce8a6c25118c",
  "1600210492486-724fe5c67fb0",
  "1505693416388-ac5ce068fe85",
];
const url = (i: number) =>
  `https://images.unsplash.com/photo-${shots[i]}?auto=format&fit=crop&w=1920&q=85`;

export function Interior({ locale }: { locale: Locale }) {
  const t = discovery[locale];
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(0);
  const [open, setOpen] = useState(false);
  const start = useRef<number>();
  // The page's scroll controls a short push in. The tour has its own scroll area.
  useEffect(() => {
    const panel = stage.current!;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    function draw() {
      raf = 0;
      const progress = Math.min(
        1,
        Math.max(0, -panel.getBoundingClientRect().top / panel.offsetHeight),
      );
      panel.style.setProperty("--camera", String(media.matches ? 1 : 1 + progress * 0.14));
    }
    function scroll() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    draw();
    media.addEventListener("change", scroll);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      media.removeEventListener("change", scroll);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const modal = dialog.current!;
    modal.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    track.current!.scrollTop = view * track.current!.clientHeight;
    return () => {
      document.body.style.overflow = previous;
      modal.close();
    };
    // Only set the initial position on entry. Scrolling then drives the index.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  function move(by: number) {
    const i = (view + by + shots.length) % shots.length;
    if (open && track.current)
      track.current.scrollTo({
        top: i * track.current.clientHeight,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    else setView(i);
  }
  function media(i: number, priority = false) {
    return (
      <Image
        key={i}
        fill
        src={url(i)}
        alt={t.scenes[i]}
        priority={priority}
        sizes="(max-width: 1160px) 100vw, 1160px"
        unoptimized
      />
    );
  }
  const controls = (
    <>
      <button type="button" onClick={() => move(-1)} aria-label={t.previous}>
        <ArrowLeft />
      </button>
      <span aria-live="polite">
        {view + 1} / {shots.length}
      </span>
      <button type="button" onClick={() => move(1)} aria-label={t.next}>
        <ArrowRight />
      </button>
    </>
  );
  return (
    <>
      <div className="rh-stage" ref={stage}>
        {media(view, true)}
        <div className="rh-hero-copy">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <div className="rh-camera">
          <button className="rh-enter" type="button" onClick={() => setOpen(true)}>
            <Maximize2 />
            {t.examples}
          </button>
          {controls}
        </div>
      </div>
      {open && (
        <dialog
          ref={dialog}
          aria-label={t.examples}
          className="rh-tour"
          onCancel={() => setOpen(false)}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              move(["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1);
            }
          }}
        >
          <div
            className="rh-film"
            tabIndex={0}
            ref={track}
            onTouchStart={(e) => {
              start.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - (start.current ?? 0);
              if (Math.abs(dx) > 75) move(dx < 0 ? 1 : -1);
            }}
            onScroll={(e) => {
              const el = e.currentTarget;
              const frame = el.scrollTop / el.clientHeight;
              setView(Math.max(0, Math.min(shots.length - 1, Math.round(frame))));
              Array.from(el.children).forEach((item, i) =>
                (item as HTMLElement).style.setProperty(
                  "--depth",
                  String(1 + Math.min(1, Math.abs(frame - i)) * 0.12),
                ),
              );
            }}
          >
            {shots.map((_, i) => (
              <div key={i}>{media(i)}</div>
            ))}
          </div>
          <div className="rh-controls">
            <strong>{t.scenes[view]}</strong>
            {controls}
            <button type="button" aria-label={t.close} onClick={() => setOpen(false)}>
              <X />
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
