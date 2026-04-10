import { atom, getDefaultStore, type Atom } from "jotai";
import type { Store } from "jotai/vanilla/store";
import { signalAtom, type SignalAtom } from "./utils/signalAtom.js";

export type NoteInit = {
  active: boolean;
  position: number;
  // length: number
};

export type NoteDeps = {
  progress: Atom<number>;
  reset: SignalAtom;
};

export const createNote = (init: NoteInit, deps: NoteDeps, store?: Store) => {
  store = store ?? getDefaultStore();

  const atoms = {
    trigger: signalAtom(),
    triggered: atom(false),
    active: atom(init.active),
    position: atom(init.position),
  };

  // ---------- reset
  const unsubReset = store.sub(deps.reset, () => {
    store.set(atoms.triggered, false);
  });

  // ---------- progress
  let unsubProgress: (() => void) | undefined;
  const handleProgress = () => {
    if (
      !store.get(atoms.triggered) &&
      store.get(deps.progress) >= store.get(atoms.position)
    ) {
      store.set(atoms.triggered, true);
      store.set(atoms.trigger);
    }
  };

  // ---------- active
  const handleActive = () => {
    if (store.get(atoms.active)) {
      if (store.get(deps.progress) >= store.get(atoms.position)) {
        store.set(atoms.triggered, true);
      }
      unsubProgress = store.sub(deps.progress, handleProgress);
    } else {
      if (unsubProgress) unsubProgress();
    }
  };
  const unsubActive = store.sub(atoms.active, handleActive);
  handleActive();

  let disposed = false;
  return {
    dispose: () => {
      if (disposed) return;
      disposed = true;
      unsubReset();
      unsubActive();
      if (unsubProgress) unsubProgress();
    },
    atoms,
  };
};

export type Note = ReturnType<typeof createNote>;
