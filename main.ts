// One-Star Review, Written by the Cat — arena champion, see ARENA.md
// in the bounty folder next to this repo.
//
// Champion (98 characters, 18 words): a house cat files a one-star
// review of its owner's work-from-home setup. The meeting runs past
// dinner — a feeding-time grievance, straight from the judge brief —
// so the cat eats the keyboard instead, and the punch lands on the
// last three words: it tasted like deadlines. Keyboard, meeting and
// dinner time are all named, so the complaint feels lived in, and the
// joke can only be about working from home: no other setup has a
// meeting that eats dinner and a keyboard that tastes of deadlines.
//
// The program is deterministic: it always writes the same single
// line, using only the Node standard library, with no network access
// and no model call. It checks the gate itself before writing
// (UTF-8, 1-130 characters, one line, roughly 20 words) and exits
// non-zero instead of writing a bad entry.
//
// The six arena finalists below carry their pairwise win counts from
// the 15 two-way games (C8 5-0, C3 4-1, C4 3-2, C5 2-3, C7 1-4,
// C2 0-5). choose() takes the most wins, breaking ties toward the
// shorter text, mirroring the competition's own smaller-bytes
// tie-break.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Finalist {
  line: string;
  arenaWins: number;
}

const FINALISTS: Finalist[] = [
  {
    line: "One star. His meeting ran past my dinner, so I ate his keyboard instead. It tasted like deadlines.",
    arenaWins: 5,
  },
  {
    line: "One star. The laptop gets his lap, his charger, and his full attention. I just get moved.",
    arenaWins: 4,
  },
  {
    line: "One star. I walked across his keyboard, emailed his boss, and he called my feedback a typo.",
    arenaWins: 3,
  },
  {
    line: "One star. He muted my meow on the team call. I have never been so professionally silenced.",
    arenaWins: 2,
  },
  {
    line: "One star. My box is under his desk, his laptop is on it, and guess which one he pets.",
    arenaWins: 1,
  },
  {
    line: "One star. I sat on his keyboard during the big call, and somehow I am the unprofessional one.",
    arenaWins: 0,
  },
];

function choose(finalists: Finalist[]): string {
  let champion: Finalist | null = null;
  for (const entry of finalists) {
    if (
      champion === null ||
      entry.arenaWins > champion.arenaWins ||
      (entry.arenaWins === champion.arenaWins &&
        entry.line.length < champion.line.length)
    ) {
      champion = entry;
    }
  }
  if (champion === null) {
    throw new Error("arena produced no finalists");
  }
  return champion.line;
}

function abort(reason: string): never {
  console.error(`refusing to write entry: ${reason}`);
  process.exit(1);
}

function run(): void {
  const line = choose(FINALISTS).trim();

  if (line.length < 1 || line.length > 130) {
    abort(`entry is ${line.length} characters, outside the 1-130 gate`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    abort("entry must be a single line");
  }
  const words = line.split(/\s+/).filter((w) => w.length > 0);
  if (words.length < 10 || words.length > 25) {
    abort(`entry is ${words.length} words, outside roughly 20`);
  }
  // The review must stay on the brief: a one-star review, in the
  // cat's voice, about the work-from-home setup itself.
  if (!line.startsWith("One star.")) {
    abort("entry must open as a one-star review");
  }
  if (!/keyboard|meeting|desk|chair|laptop|video call/.test(line)) {
    abort("entry must name a concrete home-office detail");
  }
  if (!/dinner|feeding|lap|box|meow/.test(line)) {
    abort("entry must carry a feline preoccupation");
  }
  // Never ship a byte-identical copy of a known gold-set line: a
  // copy shares that line's rate and takes no prize. These two are
  // the gold lines whose exact text this build was given; the third
  // gold line's text was never in this session, so it cannot be
  // listed — and the champion was written fresh regardless.
  const goldLines = [
    "One star. She closes the bathroom door like I don't pay the rent. I do. In hair.",
    "I knocked his water glass off the table and he called it an accident. It was a performance review.",
  ];
  if (goldLines.includes(line)) {
    abort("entry copies a gold-set line verbatim");
  }

  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, line, "utf-8");
  console.log(`entry written: ${line.length} chars, ${words.length} words -> ${target}`);
}

run();
