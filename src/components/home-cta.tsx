"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const CHARS = ".:-=+*#%/\\|";

function pseudoRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function buildAscii(rows: number, cols: number) {
  const rand = pseudoRandom(1337);
  let out = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out += CHARS[Math.floor(rand() * CHARS.length)];
    }
    if (r < rows - 1) out += "\n";
  }
  return out;
}

const ROWS = 40;
const COLS = 520;
const ASCII_ART = buildAscii(ROWS, COLS);

export default function HomeCTA() {
  const [display, setDisplay] = useState(ASCII_ART);
  const scrambledRef = useRef<Map<number, { char: string; until: number }>>(
    new Map(),
  );
  const headRef = useRef({ r: 0, c: 0, dir: 1 });

  useEffect(() => {
    let cancelled = false;
    const interval = setInterval(() => {
      if (cancelled) return;
      const now = Date.now();
      const map = scrambledRef.current;
      const h = headRef.current;

      const runLen = 10;
      for (let i = 0; i < runLen; i++) {
        const c = h.c + h.dir * i;
        if (c < 0 || c >= COLS) continue;
        for (const dr of [-1, 0, 1]) {
          const r = h.r + dr;
          if (r < 0 || r >= ROWS) continue;
          const idx = r * (COLS + 1) + c;
          if (ASCII_ART[idx] === "\n" || idx >= ASCII_ART.length) continue;
          map.set(idx, {
            char: CHARS[Math.floor(randomChar()) % CHARS.length],
            until: now + 280 + Math.random() * 220,
          });
        }
      }

      h.c += h.dir * runLen;
      if (h.c >= COLS) {
        h.c = COLS - 1;
        h.dir = -1;
        h.r = (h.r + 1) % ROWS;
      } else if (h.c < 0) {
        h.c = 0;
        h.dir = 1;
        h.r = (h.r + 1) % ROWS;
      }

      for (const [k, v] of map.entries()) {
        if (v.until <= now) map.delete(k);
      }

      let out = "";
      for (let i = 0; i < ASCII_ART.length; i++) {
        const ch = ASCII_ART[i];
        if (ch === "\n") {
          out += "\n";
          continue;
        }
        const s = map.get(i);
        out += s ? s.char : ch;
      }
      setDisplay(out);
    }, 200);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <section className="relative bg-background-400/5 overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 overflow-hidden text-foreground-100/[0.12] pointer-events-none"
        style={{
          maskImage:
            "radial-gradient(ellipse 120% 200% at 50% 50%, transparent 5%, rgba(0,0,0,0.15) 35%, black 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 120% 200% at 50% 50%, transparent 5%, rgba(0,0,0,0.15) 35%, black 75%)",
        }}
      >
        <pre className="absolute inset-0 left-1/2 -translate-x-1/2 px-4 w-max min-w-full h-full font-mono text-sm text-center leading-[1.15] whitespace-pre select-none flex flex-col justify-center overflow-hidden">
          {display}
        </pre>
      </div>

      <div className="relative px-4 sm:px-6 md:px-[8vw] lg:px-[15vw] py-16 sm:py-20 md:py-24">
        <div className="justify-items-center gap-6 grid mx-auto max-w-3xl text-center">
          <p className="font-mono text-background-200/70 text-xs uppercase tracking-[0.2em]">
            Got something in mind?
          </p>
          <h2 className="font-semibold text-4xl sm:text-5xl md:text-6xl tracking-tight">
            Why not say hello?
          </h2>
          <p className="max-w-[42ch] text-background-200">
            Whether it’s a project, a question, or just a random thought - my
            inbox is open.
          </p>
          <Link
            href="/contact"
            className="!gap-1 mt-2 text-sm primary-button icon-label"
          >
            Start a conversation
            <ArrowUpRight className="text-foreground-100/50" size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function randomChar() {
  return Math.floor(Math.random() * CHARS.length);
}
