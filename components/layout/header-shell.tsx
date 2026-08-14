"use client";
import { useEffect, useState } from "react";
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 8); onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, []);
  return <div className={scrolled ? "bg-white/90 shadow-[0_8px_24px_-18px_rgba(23,56,50,.45)]" : "bg-white/75"}>{children}</div>;
}
