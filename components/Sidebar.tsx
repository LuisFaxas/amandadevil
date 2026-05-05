"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const sections: { href: string; label: string; index: string }[] = [
  { href: "/", label: "Dashboard", index: "I" },
  { href: "/collection", label: "Collection", index: "II" },
  { href: "/script", label: "Script Builder", index: "III" },
  { href: "/segments", label: "Piece Segments", index: "IV" },
  { href: "/research", label: "Research Library", index: "V" },
  { href: "/references", label: "Reference Clips", index: "VI" },
  { href: "/filming", label: "Filming & B-Roll", index: "VII" },
  { href: "/editing", label: "Editing Timeline", index: "VIII" },
  { href: "/recommendations", label: "Recommendation Matrix", index: "IX" },
  { href: "/wishlist", label: "Wishlist", index: "X" },
  { href: "/tasks", label: "Tasks", index: "XI" },
  { href: "/export", label: "Export", index: "XII" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between border-b border-graphite bg-ink/95 backdrop-blur px-5 py-3">
        <div>
          <p className="editorial-heading">Westwood</p>
          <p className="display-serif text-pearl text-lg leading-none">
            Archive Studio
          </p>
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <aside
        className={cn(
          "fixed top-0 left-0 z-20 h-screen w-72 border-r border-graphite bg-ink/95 backdrop-blur-md flex flex-col transition-transform duration-200",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="hidden lg:block px-7 pt-10 pb-6 border-b border-graphite/60">
          <p className="editorial-heading mb-2">Project file no. 001</p>
          <p className="display-serif text-3xl text-pearl leading-tight">
            Westwood
            <br />
            <span className="text-gilt">Archive</span> Studio
          </p>
          <p className="mt-3 text-[11px] tracking-wider text-ash/80">
            A collection try-on, in long form.
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 lg:py-8 space-y-1 mt-14 lg:mt-0">
          {sections.map((s) => {
            const active =
              s.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(s.href);
            return (
              <Link
                key={s.href}
                href={s.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-center gap-4 px-3 py-2.5 border-l-2 transition-all duration-150",
                  active
                    ? "border-gilt bg-graphite/40 text-pearl"
                    : "border-transparent text-ash hover:text-pearl hover:border-graphite hover:bg-smoke/40"
                )}
              >
                <span
                  className={cn(
                    "font-serif italic text-xs w-6 text-right",
                    active ? "text-gilt" : "text-ash/60 group-hover:text-ash"
                  )}
                >
                  {s.index}.
                </span>
                <span className="text-sm tracking-wide">{s.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-7 py-5 border-t border-graphite/60 text-[10px] tracking-editorial uppercase text-ash/60">
          Buy less. Choose well. Make it last.
        </div>
      </aside>

      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-ink/70 z-10"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Spacer for mobile top bar */}
      <div className="lg:hidden h-16" />
    </>
  );
}
