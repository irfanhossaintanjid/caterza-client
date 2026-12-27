"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react/dist/cjs/lucide-react.js";

type ConfirmationDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  isPending?: boolean;
  tone?: "danger" | "primary";
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
};

export default function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  isPending = false,
  tone = "danger",
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    cancelRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        event.preventDefault();
        onCancel();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [open, isPending, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[#062f2b]/55 p-4">
      <section
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md rounded-2xl border border-[#dce8e3] bg-white shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#edf3f1] p-5 dark:border-[#285951]">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">
              Please confirm
            </p>
            <h2 id={titleId} className="mt-1 text-lg font-bold text-[#193936] dark:text-[#eaf5f0]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            aria-label="Close confirmation dialog"
            className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#164c46]"
          >
            <X size={18} />
          </button>
        </div>
        <p id={descriptionId} className="px-5 py-5 text-[11px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">
          {description}
        </p>
        <div className="flex justify-end gap-2 border-t border-[#edf3f1] p-5 dark:border-[#285951]">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#31544b] dark:text-[#b8d0c7]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={isPending}
            className={`rounded-lg px-4 py-2.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
              tone === "danger"
                ? "bg-[#b14f4f] hover:bg-[#963f3f]"
                : "bg-[#145b59] hover:bg-[#0d766a] dark:bg-[#62c6a5] dark:text-[#102625] dark:hover:bg-[#86d7ba]"
            }`}
          >
            {isPending ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
