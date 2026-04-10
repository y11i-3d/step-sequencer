import { atom } from "jotai";
import { getDefaultStore } from "jotai/vanilla";
import type { Store } from "jotai/vanilla/store";
import { createTrack } from "./track.js";
import { signalAtom } from "./utils/signalAtom.js";

export type SequencerInit = {
  bpm: number;
  stepsPerMeasure: number;
  tracks: boolean[][];
};

export const createSequencer = (init: SequencerInit, store?: Store) => {
  store = store ?? getDefaultStore();

  const atoms = {
    bpm: atom(init.bpm),
    length: atom(
      () =>
        Math.max(init.stepsPerMeasure, ...init.tracks.map((t) => t.length)) /
        init.stepsPerMeasure,
    ),
    progress: atom(0),

    reset: signalAtom(),
  };

  const derivedAtom = {
    step: atom((get) => Math.floor(get(atoms.progress) * init.stepsPerMeasure)),
  };

  const actionAtoms = {
    tick: atom(null, (get, set, delta: number) => {
      const bpm = get(atoms.bpm);
      const length = get(atoms.length);
      const progress = get(atoms.progress);
      const next = progress + (delta * bpm) / 240;
      if (next >= length) {
        set(atoms.reset);
        set(atoms.progress, next % length);
      } else {
        set(atoms.progress, next);
      }
    }),
  };

  const tracks = init.tracks.map((actives) => {
    const trackObj = createTrack(
      { notes: actives, stepsPerMeasure: init.stepsPerMeasure },
      { progress: atoms.progress, reset: atoms.reset },
      store,
    );

    return {
      dispose: () => {
        trackObj.dispose();
      },
      atoms: trackObj.atoms,
    };
  });

  let disposed = false;
  return {
    dispose: () => {
      if (disposed) return;
      disposed = true;
      tracks.forEach((t) => t.dispose());
    },
    atoms: {
      ...atoms,
      ...derivedAtom,
      ...actionAtoms,
      tracks: tracks.map((t) => t.atoms),
    },
  };
};

export type Sequencer = ReturnType<typeof createSequencer>;
export type SequencerAtoms = Sequencer["atoms"];
