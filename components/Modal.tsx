"use client";

import { ReactNode, useEffect } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  width?: "sm" | "md" | "lg" | "xl";
}

const widths = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
  xl: "max-w-6xl",
};

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  width = "lg",
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/80 backdrop-blur-sm overflow-y-auto p-4 md:p-10"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${widths[width]} bg-smoke border border-graphite shadow-editorial rounded-sm`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between border-b border-graphite px-6 py-5">
          <div>
            {eyebrow && <p className="editorial-heading mb-1">{eyebrow}</p>}
            {title && (
              <h2 className="display-serif text-2xl text-pearl">{title}</h2>
            )}
          </div>
          <button onClick={onClose} className="btn btn-ghost">
            Close
          </button>
        </header>
        <div className="px-6 py-6 max-h-[75vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
