import type { Atom } from "jotai";
import { getDefaultStore } from "jotai/vanilla";
import type { Store } from "jotai/vanilla/store";
import { createNote } from "./note.js";
import { signalAtom, type SignalAtom } from "./utils/signalAtom.js";

export type TrackInit = {
  notes: boolean[];
  stepsPerMeasure: number;
};

export type TrackDeps = {
  progress: Atom<number>;
  reset: SignalAtom;
};

export const createTrack = (
  init: TrackInit,
  deps: TrackDeps,
  store?: Store,
) => {
  store = store ?? getDefaultStore();

  const atoms = {
    trigger: signalAtom(),
  };

  const notes = init.notes.map((active, index) => {
    const position = index / init.stepsPerMeasure;
    const noteObj = createNote({ active, position }, deps, store);

    const unsubTrigger = store.sub(noteObj.atoms.trigger, () =>
      store.set(atoms.trigger),
    );

    return {
      dispose: () => {
        unsubTrigger();
        noteObj.dispose();
      },
      atoms: noteObj.atoms,
    };
  });

  let disposed = false;
  return {
    dispose: () => {
      if (disposed) return;
      disposed = true;
      notes.forEach((n) => n.dispose());
    },
    atoms: {
      ...atoms,
      notes: notes.map((n) => n.atoms),
    },
  };
};

export type Track = ReturnType<typeof createTrack>;
