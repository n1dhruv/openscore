// OpenScore 10s Landing-Page Motion Graphic — Sleek 120 BPM E-minor Score
// 5 bars of 4/4 at 120.0 BPM = 10.000 seconds EXACT (2.000 s per bar).
// Bar 1 (0.0-2.0s): HeroIntro — clean Em pulse + shimmer
// Bar 2 (2.0-4.0s): 4-node flow — crisp ascending arpeggio matching nodes 01->02->03->04
// Bar 3 (4.0-6.0s): Verifiable fairness — taut rising build
// Bar 4 (6.0-8.0s): "Ship code. Prove it." — full-frame Em9 phosphor drop!
// Bar 5 (8.0-10.0s): OpenScore lockup — resolving Em ring-out (loops cleanly!)

import { line } from "../.agents/skills/take-one/scripts/music/plan.mjs";

const BPB = 4;
const BPM = 120;
const BARS = 5;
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
  "[E3 G3 B3]:4",
  "[C3 E3 G3 B3]:2 [D3 F#3 A3]:2",
  "[E3 G3 B3]:2 [G3 B3 D4]:1.5 r:.5",
  "[E3 G3 B3 D4 F#4]:2 [C3 E3 G3 B3]:2",
  "[E3 B3 E4]:3.5 r:.5",
];

const STRINGS = [
  null,
  "[E4 G4]:4",
  "[E4 B4]:2 [G4 B4]:1.5 r:.5",
  "[E4 B4 E5]:2 [C4 G4 B4]:2",
  "[E4 B4]:3.5 r:.5",
];

const PLUCK = [
  "E4:1 B4:1 E5:1 B4:1",
  "E4:.5 G4:.5 B4:.5 E5:.5 F#4:.5 A4:.5 D5:.5 F#5:.5",
  "G4:.5 B4:.5 E5:.5 B4:.5 G4:.5 B4:.5 D5:.5 r:.5",
  "B5:1 G5:.5 F#5:.5 E5:1 G5:.5 B5:.5",
  "E5:1.5 B4:2 r:.5",
];

const BASS = [
  "E2:2 E2:2",
  "C2:2 D2:2",
  "E2:1 G2:.5 B2:.5 G2:1 F#2:.5 r:.5",
  "E2:1 E2:.5 B2:.5 C2:1 C2:.5 G2:.5",
  "E2:3.5 r:.5",
];

const SUB = [
  "E1:4",
  "C2:2 D2:2",
  "E1:2 G1:1.5 r:.5",
  "E1:2 C2:2",
  "E1:3.5 r:.5",
];

const KICK = [
  "C4:1@.6 r:1 C4:1@.65 r:1",
  "C4:1 C4:1 C4:1 C4:1",
  "C4:1 C4:1 C4:.5 C4:.5 C4:.5@.9 r:.5",
  "C4:1 C4:1 C4:1 C4:1",
  "C4:1 r:3",
];

const SNARE = [
  "r:4",
  "r:1 C4:1@.65 r:1 C4:1@.75",
  "r:1 C4:1@.8 r:.5 C4:.5@.75 C4:.5@.85 r:.5",
  "r:1 C4:1@.95 r:1 C4:1@.95",
  "C4:1@.65 r:3",
];

const HATS = [
  "C4:.5@.5 r:.5 C4:.5@.45 r:.5 C4:.5@.55 r:.5 C4:.5@.45 r:.5",
  "C4:.5@.8 C4:.5@.35 C4:.5@.7 C4:.5@.35 C4:.5@.85 C4:.5@.35 C4:.5@.7 C4:.5@.4",
  "C4:.25@.8 C4:.25@.35 C4:.25@.65 C4:.25@.35 C4:.25@.85 C4:.25@.4 C4:.25@.7 C4:.25@.45 C4:.25@.9 C4:.25@.45 r:1.5",
  "C4:.5@.95 C4:.5@.45 C4:.5@.85 C4:.5@.45 C4:.5@.95 C4:.5@.45 C4:.5@.85 C4:.5@.5",
  "C4:.5@.8 r:3.5",
];

export default () => ({
  title: "OpenScore — Landing Graphic (120 BPM, 10s)",
  seed: 12010,
  tail: 1.5,
  harmony: [
    { t: 0, name: "Em" },
    { t: 4, name: "Cmaj7" },
    { t: 6, name: "D" },
    { t: 8, name: "Em" },
    { t: 10, name: "G" },
    { t: 12, name: "Em9" },
    { t: 14, name: "Cmaj7" },
    { t: 16, name: "Em" },
  ],
  plan: {
    style: "drive",
    tempo: BPM,
    meter: "4/4",
    swing: 0.5,
    loop: false,
    phraseBars: 4,
    sections: [
      { id: "hero", bars: 1, mood: "drive", key: "E", mode: "aeolian", melody: ["drone"], dyn: [0.58, 0.68] },
      { id: "flow", bars: 1, mood: "drive", key: "E", mode: "aeolian", melody: ["arpeggio"], dyn: [0.72, 0.80] },
      { id: "fair", bars: 1, mood: "tension", key: "E", mode: "aeolian", melody: ["sequence"], dyn: [0.78, 0.90] },
      { id: "drop", bars: 1, mood: "triumph", key: "E", mode: "aeolian", melody: ["hook"], dyn: [0.96, 0.90] },
      { id: "end",  bars: 1, mood: "triumph", key: "E", mode: "aeolian", melody: ["drone"], dyn: [0.78, 0.45], ending: true },
    ],
  },
  parts: [
    { id: "pad", inst: "warmPad", role: "accomp", notes: byBar("accomp", 0.58, (b) => PAD[b], { roll: 0.015 }), gainDb: -4, opts: { cut: 2800, attack: 0.14, release: 0.85, spread: 0.85 }, send: 0.35 },
    { id: "strings", inst: "strings", role: "accomp", notes: byBar("accomp", 0.52, (b) => STRINGS[b]), gainDb: -5, opts: { attack: 0.10, release: 0.60, bright: 3600, width: 0.8 }, send: 0.40 },
    { id: "pluck", inst: "softPluck", role: "melody", notes: byBar("melody", 0.82, (b) => PLUCK[b]), gainDb: 3.5, opts: { decay: 0.38, bright: 6800, delay: DOTTED_EIGHTH, feedback: 0.25, delayMix: 0.22, grid: true }, send: 0.24 },
    { id: "bass", inst: "bass", role: "bass", notes: byBar("bass", 0.84, (b) => BASS[b]), gainDb: -2, opts: { grid: true } },
    { id: "sub", inst: "sub", role: "bass", notes: byBar("bass", 0.78, (b) => SUB[b]), gainDb: -6, opts: { cut: 140, grid: true } },
    { id: "kick", inst: "kick", role: "drum", notes: byBar("drum", 0.92, (b) => KICK[b]), gainDb: 1.5, opts: { grid: true }, send: 0.05 },
    { id: "snare", inst: "snare", role: "drum", notes: byBar("drum", 0.76, (b) => SNARE[b]), gainDb: 3.5, opts: { grid: true }, send: 0.22 },
    { id: "hat", inst: "hat", role: "drum", notes: byBar("drum", 0.56, (b) => HATS[b]), opts: { pan: 0.2, grid: true }, gainDb: 15, send: 0.10 },
  ],
  fx: {
    duck: { by: "kick", parts: ["pad", "strings"], depth: 0.45, release: 0.20 },
  },
  stemTargets: { kick: -13, snare: -20, hat: -27, bass: -17, sub: -18, pad: -21, pluck: -16, strings: -23 },
});
