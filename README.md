# @y11i-3d/step-sequencer

A lightweight Jotai-based step sequencer library.

[![npm version](https://img.shields.io/npm/v/@y11i-3d/step-sequencer.svg)](https://www.npmjs.com/package/@y11i-3d/step-sequencer)
[![Build](https://github.com/y11i-3d/step-sequencer/actions/workflows/main.yml/badge.svg)](https://github.com/y11i-3d/step-sequencer/actions/workflows/main.yml)

## Demo

https://y11i-3d.github.io/step-sequencer/

## Installation

```sh
npm install @y11i-3d/step-sequencer
```

## Usage

```ts
import { createSequencer } from "@y11i-3d/step-sequencer";
import { getDefaultStore } from "jotai/vanilla";

const store = getDefaultStore();

const sequence = createSequencer(
  {
    bpm: 120,
    stepsPerMeasure: 8,
    tracks: [
      [true, false, true, false, true, false, true, false],
      [false, false, true, false, false, false, true, false],
    ],
  },
  store,
);

// Call on every frame with delta time in seconds
const tick = (delta: number) => {
  store.set(sequence.atoms.tick, delta);
};

// Subscribe to track triggers
const unsub = store.sub(sequence.atoms.tracks[0].trigger, () => {
  console.log(`track 0 triggered at step ${store.get(sequence.atoms.step)}`);
});

// Toggle a note
store.set(sequence.atoms.tracks[0].notes[2].active, false);

// Change BPM
store.set(sequence.atoms.bpm, 140);

// Cleanup
sequence.dispose();
unsub();
```
