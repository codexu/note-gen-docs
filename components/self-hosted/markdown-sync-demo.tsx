"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

import { NoteGenDeviceShowcase } from "@/components/home/note-gen-demo";

type DemoLanguage = "cn" | "en";

const demoCopy = {
  cn: {
    section: "晚餐安排",
    sentence: "湖滨餐厅已预约 19:00 靠窗座位。",
  },
  en: {
    section: "Dinner plan",
    sentence: "Window table booked at a Paris bistro for 19:00.",
  },
} as const;

const SyncProgress = createContext({ desktop: 0, mobile: 0 });

export function MarkdownSyncDemo({ lang }: { lang: DemoLanguage }) {
  const copy = demoCopy[lang];

  return (
    <div className="pb-8 sm:pb-12">
      <SyncPlayback sentenceLength={Array.from(copy.sentence).length}>
        <NoteGenDeviceShowcase
          lang={lang}
          writingUpdate={{
            desktop: <SyncNoteUpdate copy={copy} device="desktop" />,
            mobile: <SyncNoteUpdate copy={copy} device="mobile" />,
          }}
        />
      </SyncPlayback>
    </div>
  );
}

function SyncPlayback({ sentenceLength, children }: { sentenceLength: number; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => setTick((current) => current + 1), 100);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const cycle = reduceMotion ? sentenceLength + 10 : tick % (sentenceLength + 25);
  const updating = cycle < sentenceLength + 15;
  const mobile = updating ? Math.min(cycle, sentenceLength) : 0;
  const desktop = updating ? Math.max(0, Math.min(cycle - 5, sentenceLength)) : 0;

  return <SyncProgress.Provider value={{ desktop, mobile }}>{children}</SyncProgress.Provider>;
}

function SyncNoteUpdate({ copy, device }: { copy: (typeof demoCopy)[DemoLanguage]; device: "desktop" | "mobile" }) {
  const count = useContext(SyncProgress)[device];
  const characters = Array.from(copy.sentence);
  const typing = count > 0 && count < characters.length;

  return (
    <div className="mt-4 text-sm leading-6">
      <h2 className="font-semibold">{copy.section}</h2>
      <p className="mt-1 grid text-muted-foreground">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">{copy.sentence}</span>
        <span className="col-start-1 row-start-1">
          {characters.slice(0, count).join("")}
          {typing && (device === "desktop" ? <RemoteCursor /> : <LocalCaret />)}
        </span>
      </p>
    </div>
  );
}

function RemoteCursor() {
  return (
    <span aria-hidden="true" className="relative inline-block h-[1.25em] w-0 border-l-2 border-blue-600 align-text-bottom">
      <span className="absolute bottom-full -left-0.5 rounded-[4px_4px_4px_0] bg-blue-600 px-1 text-[9px] font-semibold leading-tight text-white">
        iPhone
      </span>
    </span>
  );
}

function LocalCaret() {
  return <span aria-hidden="true" className="ml-px inline-block h-[1.15em] w-px animate-pulse bg-foreground align-text-bottom" />;
}
