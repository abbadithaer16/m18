"use client";

import { Share, SquarePlus, Smartphone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallWindow = Window & { __installPrompt?: InstallPromptEvent | null };
type Mode = "hidden" | "prompt" | "ios";

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/**
 * "ثبّت التطبيق": Android/desktop Chrome use the captured beforeinstallprompt
 * event; iOS gets a short sheet explaining Share -> Add to Home Screen.
 * Hidden when already installed or when the browser cannot install.
 */
export function InstallButton({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<Mode>("hidden");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isStandalone()) return;
    if (isIOS()) {
      setMode("ios");
      return;
    }
    const w = window as InstallWindow;
    const check = () => setMode(w.__installPrompt ? "prompt" : "hidden");
    const installed = () => {
      w.__installPrompt = null;
      setMode("hidden");
    };
    check();
    window.addEventListener("installpromptready", check);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("installpromptready", check);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (mode === "hidden") return null;

  const onClick = async () => {
    if (mode === "ios") {
      dialogRef.current?.showModal();
      return;
    }
    const w = window as InstallWindow;
    const event = w.__installPrompt;
    if (!event) return;
    w.__installPrompt = null;
    await event.prompt();
    await event.userChoice.catch(() => undefined);
    // The captured prompt can only be used once.
    setMode("hidden");
  };

  return (
    <>
      <button type="button" onClick={onClick} className={className}>
        <Smartphone className="size-4" aria-hidden="true" />
        ثبّت التطبيق
      </button>
      {mode === "ios" && (
        <dialog
          ref={dialogRef}
          aria-labelledby="ios-install-title"
          className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-lg bg-white p-0 text-graphite backdrop:bg-graphite/50 sm:inset-x-auto sm:mx-auto sm:mb-6 sm:max-w-md sm:rounded-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        >
          <div className="px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="flex items-start justify-between gap-4">
              <h2 id="ios-install-title" className="font-display text-xl font-bold">
                ثبّت التطبيق على جهازك
              </h2>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="-me-2 -mt-1 grid size-10 place-items-center rounded-full text-stone-ink hover:text-graphite"
                aria-label="إغلاق"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <ol className="mt-4 space-y-4 text-base">
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-worktop font-bold">1</span>
                <span>
                  اضغط زر المشاركة <Share className="mx-1 inline size-5 align-text-bottom text-brand" aria-label="مشاركة" /> (إذا ما
                  بيّن، افتح قائمة «⋯» أول).
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-worktop font-bold">2</span>
                <span>
                  <SquarePlus className="me-1 inline size-5 align-text-bottom text-brand" aria-hidden="true" />
                  اختر «إضافة إلى الشاشة الرئيسية».
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-worktop font-bold">3</span>
                <span>اضغط «إضافة»، وبيطلع التطبيق على الشاشة الرئيسية.</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-graphite font-bold text-worktop"
            >
              تمام
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
