"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

export function CategoryFilterDrawer({
  children,
  closeLabel,
  openLabel,
}: {
  children: ReactNode;
  closeLabel: string;
  openLabel: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <div className="md:hidden">
      <button
        className="flex min-h-11 w-full items-center justify-between rounded-[1.5rem] border border-brand-ink/15 bg-brand-white px-5 py-3 font-semibold"
        onClick={() => dialogRef.current?.showModal()}
        ref={openerRef}
        type="button"
      >
        {openLabel}
        <span aria-hidden="true">☰</span>
      </button>
      <dialog
        aria-label={openLabel}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-brand-ink/45"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => openerRef.current?.focus()}
        ref={dialogRef}
      >
        <div className="ms-auto flex h-full w-[min(90vw,24rem)] flex-col overflow-y-auto bg-brand-white p-5 shadow-2xl">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">{openLabel}</h2>
            <button
              aria-label={closeLabel}
              className="grid min-h-11 min-w-11 place-items-center rounded-full border border-brand-ink/20 text-2xl"
              onClick={close}
              type="button"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}
