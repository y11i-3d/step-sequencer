import { useStore } from "jotai";
import type { Store } from "jotai/vanilla/store";
import { useEffect, useMemo } from "react";
import { createSequencer, type SequencerInit } from "../sequencer.js";

export const useSequencer = (init: SequencerInit, store?: Store) => {
  const defaultStore = useStore();
  store ??= defaultStore;

  // eslint-disable-next-line react-hooks/exhaustive-deps -- init and store are initializers, not reactive deps
  const sequence = useMemo(() => createSequencer(init, store), []);

  useEffect(() => () => sequence.dispose(), [sequence]);

  return sequence.atoms;
};
