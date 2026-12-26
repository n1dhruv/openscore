// OpenScore 15s Teaser — Original 128 BPM E-minor score
// 8 bars of 4/4 at 128.0 BPM = 15.000 seconds EXACT.
// Bar 1 (0.000s): Hook — razor ostinato pulse
// Bar 2 (1.875s): Self-merge rejection — sharp tension break + drop-out
// Bar 3 (3.750s): Independent merge unlock (4.0) — driving kick returns
// Bar 4 (5.625s): Repo (+1.5) & Scope (+1.0) — ascending groove
// Bar 5 (7.500s): Issue (+1.5), Tests (+1.0), Approval (+1.0) — build + brief hush
// Bar 6 (9.375s): 10.0 PAYOFF DROP — full-energy Em9 hit
// Bar 7 (11.250s): Shared-rank tie (#1 = #1) — tight groove lock
// Bar 8 (13.125s): End card ("Ship code. Prove it.") — clean resolving ring-out

import { line } from "../.agents/skills/take-one/scripts/music/plan.mjs";

const BPB = 4;
const BPM = 128;
const BARS = 8;
const EIGHTH = 60 / BPM / 2;
const DOTTED_EIGHTH = (60 / BPM) * 0.75;

const byBar = (role, v, fn, extra = {}) => {
  const out = [];
  for (let b = 0; b < BARS; b++) {
    const s = fn(b);
    if (s) out.push(...line(b * 4, s, { role, v, bpb: BPB, ...extra }));
  }
  return out;
};

const PAD = [
  "[E3 G3 B3]:4",            // 1 Em
  "[E3 G3 B3]:2 r:2",        // 2 dark cut on rejection
  "[E3 G3 B3 D4]:4",         // 3 Em7 unlock
  "[C3 E3 G3 B3]:2 [D3 F#3 A3 C4]:2", // 4 Cmaj7 -> D7 climb
  "[E3 G3 B3]:2 [G3 B3 D4]:1.5 r:.5", // 5 Em -> G, tiny breath before drop
  "[E3 G3 B3 D4 F#4]:2 [C3 E3 G3 B3]:2", // 6 DROP: Em9 -> Cmaj7
  "[D3 F#3 A3]:2 [E3 G3 B3]:2", // 7 D -> Em tie lock
  "[E3 B3 E4]:3.5 r:.5",     // 8 resolve & ring out
];

const STRINGS = [
  null,
  null,
  "[B3 E4]:4",
  "[C4 E4]:2 [D4 F#4]:2",
  "[E4 G4]:2 [G4 B4]:1.5 r:.5",
  "[E4 B4 E5]:2 [C4 G4 B4]:2",
  "[D4 A4]:2 [E4 B4]:2",
  "[E4 B4]:3.5 r:.5",
];

const PLUCK = [
  "E4:.5 B4:.5 E5:.5 B4:.5 G4:.5 B4:.5 F#5:.5 B4:.5", // 1 urgent hook
  "E4:.5 r:1.5 B3:.5 r:1.5",                         // 2 austere break
  "E5:.5 B4:.5 G5:.5 E5:.5 B5:.5 G5:.5 E5:.5 B4:.5", // 3 unlock surge
  "C5:.5 G4:.5 E5:.5 G5:.5 D5:.5 A4:.5 F#5:.5 A5:.5",// 4 repo + scope lift
  "E5:.5 G5:.5 B5:.5 G5:.5 B5:.25 A5:.25 G5:.25 F#5:.25 E5:.5 r:.5", // 5 escalating build + breath
  "B5:1 G5:.5 F#5:.5 E5:1 G5:.5 B5:.5",              // 6 triumphant 10.0 hook
  "A5:.5 F#5:.5 D5:1 G5:.5 E5:.5 B4:1",              // 7 lock cadence
  "E5:1.5 B4:2 r:.5",                                // 8 clean landing
];

const KEYS = [
  null,
  null,
  "r:.5 [G4 B4 D5]:.5 r:.5 [G4 B4 E5]:.5 r:1 [E4 G4 B4]:.5 r:.5",
  "[E4 G4 C5]:.5 r:1 [E4 G4 C5]:.5 [F#4 A4 D5]:.5 r:1 [F#4 A4 D5]:.5",
  "[G4 B4 E5]:.5 r:.5 [G4 B4 E5]:.5 r:.5 [G4 B4 D5]:.5 r:.5 [B4 D5 G5]:.5 r:.5",
  "[G4 B4 E5]:1 r:.5 [F#4 B4 D5]:.5 [E4 G4 B4]:1 r:.5 [G4 B4 E5]:.5",
  "[F#4 A4 D5]:1 r:.5 [F#4 A4 D5]:.5 [E4 G4 B4]:1 r:1",
  "[G4 B4 E5]:3 r:1",
];

const BASS = [
  "E2:.5 E2:.5 r:.5 E2:.5 E2:.5 G2:.5 F#2:.5 B1:.5", // 1 tight pulse
  "E1:1 r:1 E1:.5 r:1.5",                            // 2 guillotine drop
  "E2:1 E2:.5 G2:.5 E2:1 B1:.5 D2:.5",               // 3 unlock drive
  "C2:1 C2:.5 E2:.5 D2:1 D2:.5 F#2:.5",              // 4 climb
  "E2:1 G2:.5 B2:.5 G2:.5 G2:.5 F#2:.5 r:.5",        // 5 push + breath
  "E2:1 E2:.5 B2:.5 C2:1 C2:.5 G2:.5",               // 6 massive drop
  "D2:1 D2:.5 A2:.5 E2:1 E2:.5 B1:.5",               // 7 tie cadence
  "E2:3.5 r:.5",                                     // 8 home
];

const SUB = [
  "E1:2 E1:2",
  "E1:1 r:3",
  "E1:4",
  "C2:2 D2:2",
  "E1:2 G1:1.5 r:.5",
  "E1:2 C2:2",
  "D2:2 E1:2",
  "E1:3.5 r:.5",
];

const KICK = [
  "C4:1 C4:1 C4:1 C4:1",                              // 1 four on floor
  "C4:1 r:1 C4:1@.55 r:1",                            // 2 slam then halt
  "C4:1 C4:1 C4:1 C4:1",                              // 3 back in
  "C4:1 C4:1 C4:1 C4:1",                              // 4 driving
  "C4:1 C4:1 C4:.5 C4:.5 C4:.5@.9 r:.5",              // 5 accelerating fill + breath
  "C4:1 C4:1 C4:1 C4:1",                              // 6 drop
  "C4:1 C4:1 C4:1 r:.5 C4:.5@.75",                    // 7 ride into hit
  "C4:1 r:3",                                         // 8 final boom
];

const SNARE = [
  "r:1 C4:1@.65 r:1 C4:1@.75",
  "r:1 C4:1@.95 r:2",
  "r:1 C4:1@.8 r:1 C4:1@.85",
  "r:1 C4:1@.85 r:1 C4:1@.9",
  "r:1 C4:1@.9 r:.5 C4:.5@.75 C4:.25@.65 C4:.25@.8 r:.5",
  "r:1 C4:1@.95 r:1 C4:1@1.0",
  "r:1 C4:1@.85 r:1 C4:1@.8",
  "C4:1@.7 r:3",
];

const HATS = [
  "C4:.5@.75 C4:.5@.35 C4:.5@.65 C4:.5@.35 C4:.5@.8 C4:.5@.35 C4:.5@.65 C4:.5@.4",
  "C4:.5@.7 r:1.5 C4:.5@.5 r:1.5",
  "C4:.5@.8 C4:.5@.4 C4:.5@.7 C4:.5@.4 C4:.5@.85 C4:.5@.4 C4:.5@.7 C4:.5@.45",
  "C4:.5@.85 C4:.5@.45 C4:.5@.75 C4:.5@.45 C4:.5@.9 C4:.5@.45 C4:.5@.8 C4:.5@.5",
  "C4:.25@.8 C4:.25@.35 C4:.25@.65 C4:.25@.35 C4:.25@.85 C4:.25@.4 C4:.25@.7 C4:.25@.45 C4:.25@.9 C4:.25@.45 C4:.25@.75 C4:.25@.5 r:1",
  "C4:.5@.95 C4:.5@.5 C4:.5@.85 C4:.5@.5 C4:.5@.95 C4:.5@.5 C4:.5@.85 C4:.5@.55",
  "C4:.5@.8 C4:.5@.4 C4:.5@.75 C4:.5@.4 C4:.5@.85 C4:.5@.45 C4:.5@.7 r:.5",
  "C4:.5@.85 r:3.5",
];

export default () => {
  const harmony = [
    { t: 0, name: "Em" },
    { t: 4, name: "Em" },
    { t: 8, name: "Em7" },
    { t: 12, name: "Cmaj7" },
    { t: 14, name: "D7" },
    { t: 16, name: "Em" },
    { t: 18, name: "G" },
    { t: 20, name: "Em9" },
    { t: 22, name: "Cmaj7" },
    { t: 24, name: "D" },
    { t: 26, name: "Em" },
    { t: 28, name: "Em" },
  ];

  return {
    title: "OpenScore — 10-Point Gate (128 BPM)",
    seed: 20261,
    tail: 1.875,
    harmony,
    plan: {
      style: "drive",
      tempo: BPM,
      meter: "4/4",
      swing: 0.5,
      loop: false,
      phraseBars: 4,
      sections: [
        { id: "hook", bars: 1, mood: "drive", key: "E", mode: "aeolian", melody: ["ostinato"], dyn: [0.68, 0.78] },
        { id: "reject", bars: 1, mood: "tension", key: "E", mode: "aeolian", melody: ["ostinato"], dyn: [0.58, 0.45] },
        { id: "unlock", bars: 1, mood: "drive", key: "E", mode: "aeolian", melody: ["hook"], dyn: [0.76, 0.84] },
        { id: "build", bars: 2, mood: "drive", key: "E", mode: "aeolian", melody: ["sequence"], dyn: [0.80, 0.94] },
        { id: "drop", bars: 1, mood: "triumph", key: "E", mode: "aeolian", melody: ["hook"], dyn: [0.98, 0.92] },
        { id: "tie", bars: 1, mood: "drive", key: "E", mode: "aeolian", melody: ["hook"], dyn: [0.84, 0.74] },
        { id: "outro", bars: 1, mood: "triumph", key: "E", mode: "aeolian", melody: ["drone"], dyn: [0.80, 0.52], ending: true },
      ],
    },
    parts: [
      { id: "pad", inst: "warmPad", role: "accomp", notes: byBar("accomp", 0.58, (b) => PAD[b], { roll: 0.015 }), gainDb: -4, opts: { cut: 2800, attack: 0.14, release: 0.9, spread: 0.85 }, send: 0.35 },
      { id: "strings", inst: "strings", role: "accomp", notes: byBar("accomp", 0.55, (b) => STRINGS[b]), gainDb: -5, opts: { attack: 0.12, release: 0.65, bright: 3600, width: 0.8 }, send: 0.4 },
      { id: "pluck", inst: "softPluck", role: "melody", notes: byBar("melody", 0.82, (b) => PLUCK[b]), gainDb: 3.5, opts: { decay: 0.36, bright: 6800, delay: DOTTED_EIGHTH, feedback: 0.28, delayMix: 0.24, grid: true }, send: 0.24 },
      { id: "keys", inst: "ePiano", role: "inner", notes: byBar("inner", 0.62, (b) => KEYS[b], { roll: 0.008 }), gainDb: -1.5, opts: { width: 0.55, grid: true }, send: 0.26 },
      { id: "bass", inst: "bass", role: "bass", notes: byBar("bass", 0.84, (b) => BASS[b]), gainDb: -2, opts: { grid: true } },
      { id: "sub", inst: "sub", role: "bass", notes: byBar("bass", 0.78, (b) => SUB[b]), gainDb: -6, opts: { cut: 140, grid: true } },
      { id: "kick", inst: "kick", role: "drum", notes: byBar("drum", 0.95, (b) => KICK[b]), gainDb: 1.5, opts: { grid: true }, send: 0.05 },
      { id: "snare", inst: "snare", role: "drum", notes: byBar("drum", 0.78, (b) => SNARE[b]), gainDb: 4, opts: { grid: true }, send: 0.24 },
      { id: "hat", inst: "hat", role: "drum", notes: byBar("drum", 0.58, (b) => HATS[b]), opts: { pan: 0.2, grid: true }, gainDb: 15, send: 0.1 },
    ],
    fx: {
      duck: { by: "kick", parts: ["pad", "strings", "keys"], depth: 0.48, release: 0.19 },
    },
    stemTargets: { kick: -13, snare: -19, hat: -26, bass: -17, sub: -18, pad: -21, pluck: -16, keys: -23, strings: -22 },
  };
};
