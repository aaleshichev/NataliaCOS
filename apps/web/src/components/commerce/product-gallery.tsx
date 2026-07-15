"use client";

import { useRef, useState } from "react";

import type { StorefrontLocale } from "@/content/storefront";
import type { CommerceProduct } from "@/lib/commerce/types";

import { ProductVisualPlaceholder } from "./product-visual-placeholder";

export function ProductGallery({
  locale,
  product,
}: {
  locale: StorefrontLocale;
  product: CommerceProduct;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const returnFocusIndexRef = useRef(0);
  const labels =
    locale === "he"
      ? {
          close: "סגירת תמונה מוגדלת",
          next: "התמונה הבאה",
          open: "פתיחת תמונה מוגדלת",
          previous: "התמונה הקודמת",
          zoom: "הגדלה",
        }
      : {
          close: "Закрыть увеличенное изображение",
          next: "Следующее изображение",
          open: "Открыть увеличенное изображение",
          previous: "Предыдущее изображение",
          zoom: "Увеличить",
        };

  function openImage(index: number) {
    returnFocusIndexRef.current = index;
    setActiveIndex(index);
    dialogRef.current?.showModal();
  }

  function move(offset: number) {
    const nextIndex = (activeIndex + offset + product.visuals.length) % product.visuals.length;
    setActiveIndex(nextIndex);
  }

  const activeVisual = product.visuals[activeIndex] ?? product.visuals[0];

  return (
    <>
      <div
        className="grid gap-4 sm:grid-cols-2"
        aria-label={product.metadata.localizedTitle[locale]}
      >
        {product.visuals.map((visual, index) => (
          <button
            aria-label={`${labels.open}: ${visual.alt[locale]}`}
            className={`group relative rounded-[1.75rem] text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong ${index === 0 ? "sm:col-span-2" : ""}`}
            key={visual.id}
            onClick={() => openImage(index)}
            ref={(node) => {
              openerRefs.current[index] = node;
            }}
            type="button"
          >
            <ProductVisualPlaceholder
              locale={locale}
              preload={index === 0}
              sizes={
                index === 0 ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 27vw, 50vw"
              }
              visual={visual}
            />
            <span className="absolute bottom-4 end-4 rounded-full bg-brand-ink/90 px-4 py-2 text-sm font-bold text-brand-white">
              {labels.zoom}
            </span>
          </button>
        ))}
      </div>
      <dialog
        aria-label={labels.open}
        className="w-[min(94vw,64rem)] max-w-none rounded-[2rem] bg-brand-gray p-4 shadow-2xl backdrop:bg-brand-ink/70 sm:p-6"
        onClose={() => openerRefs.current[returnFocusIndexRef.current]?.focus()}
        ref={dialogRef}
      >
        <div className="mb-4 flex justify-end">
          <button
            aria-label={labels.close}
            className="grid min-h-11 min-w-11 place-items-center rounded-full bg-brand-ink text-2xl text-brand-white"
            onClick={() => dialogRef.current?.close()}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {activeVisual ? (
          <ProductVisualPlaceholder
            locale={locale}
            sizes="(min-width: 1024px) 60rem, 94vw"
            visual={activeVisual}
          />
        ) : null}
        {product.visuals.length > 1 ? (
          <div className="mt-4 flex justify-between gap-4">
            <button
              className="min-h-11 rounded-full border border-brand-ink px-5 font-semibold"
              onClick={() => move(-1)}
              type="button"
            >
              {labels.previous}
            </button>
            <button
              className="min-h-11 rounded-full border border-brand-ink px-5 font-semibold"
              onClick={() => move(1)}
              type="button"
            >
              {labels.next}
            </button>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
