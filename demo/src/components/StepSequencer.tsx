// @refresh reset
"use client";

import { cNumber } from "@/libs/atom/controls/params";
import { useAtomControls } from "@/libs/atom/controls/useAtomControls";
import { serial } from "@/libs/gsap/gsapUtils";
import { createSequencer } from "@y11i-3d/step-sequencer";
import gsap from "gsap";
import { atom, useAtomValue, useStore } from "jotai";
import { useEffect, useMemo, useRef } from "react";

const tracks = [
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
].map((t) => t.map((n) => !!n));

export const StepSequencer = () => {
  const store = useStore();
  const outerBoxRef = useRef<HTMLDivElement>(null);
  const innerBoxRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragValue = useRef(false);

  const sequence = useMemo(
    () => createSequencer({ bpm: 120, stepsPerMeasure: 8, tracks }, store),
    [store],
  );

  useAtomControls({
    bpm: cNumber(sequence.atoms.bpm, { min: 60, max: 240, step: 10 }),
  });

  const currentStep = useAtomValue(sequence.atoms.step);

  const atoms = useMemo(
    () => ({
      trackActives: atom((get) =>
        sequence.atoms.tracks.map((track) =>
          track.notes.map((note) => get(note.active)),
        ),
      ),
    }),
    [sequence],
  );
  const trackActives = useAtomValue(atoms.trackActives);

  useEffect(() => {
    return () => sequence.dispose();
  }, [sequence]);

  useEffect(() => {
    const onMouseUp = () => {
      isDragging.current = false;
    };
    window.addEventListener("mouseup", onMouseUp);
    return () => window.removeEventListener("mouseup", onMouseUp);
  }, []);

  useEffect(() => {
    if (!outerBoxRef.current || !innerBoxRef.current) return;
    const outerBox = outerBoxRef.current;
    const innerBox = innerBoxRef.current;

    gsap.set(innerBox, { scale: 0 });

    const ticker = (_time: number, deltaTime: number) => {
      store.set(sequence.atoms.tick, deltaTime / 1000);
    };
    gsap.ticker.add(ticker);

    const unsubTrack1 = store.sub(sequence.atoms.tracks[0].trigger, () => {
      const stepDuration = 30 / store.get(sequence.atoms.bpm);
      serial(
        gsap.to(outerBox, { scale: 1, duration: stepDuration / 3 }),
        gsap.to(outerBox, { scale: 0.5, duration: (stepDuration * 2) / 3 }),
      );
    });

    const unsubTrack2 = store.sub(sequence.atoms.tracks[1].trigger, () => {
      const stepDuration = 30 / store.get(sequence.atoms.bpm);
      serial(
        gsap.to(innerBox, { scale: 1, duration: stepDuration / 3 }),
        gsap.to(innerBox, { scale: 0, duration: (stepDuration * 2) / 3 }),
      );
    });

    const unsubTrack3 = store.sub(sequence.atoms.tracks[2].trigger, () => {
      const stepDuration = 15 / store.get(sequence.atoms.bpm);
      gsap.to(outerBox, { rotation: "+=22.5", duration: stepDuration });
    });

    const unsubTrack4 = store.sub(sequence.atoms.tracks[3].trigger, () => {
      const stepDuration = 120 / store.get(sequence.atoms.bpm);
      serial(
        gsap.to(outerBox, {
          borderRadius: "50%",
          duration: stepDuration / 2,
        }),
        gsap.to(outerBox, {
          borderRadius: "0%",
          duration: stepDuration / 2,
        }),
      );
    });

    return () => {
      gsap.ticker.remove(ticker);
      unsubTrack1();
      unsubTrack2();
      unsubTrack3();
      unsubTrack4();
    };
  }, [store, sequence]);

  return (
    <div className="flex flex-col w-screen h-screen">
      <div className="flex-1 flex items-center justify-center">
        <div
          ref={outerBoxRef}
          className="relative flex items-center justify-center w-64 h-64 bg-black"
        >
          <div ref={innerBoxRef} className="w-1/4 h-1/4 bg-white" />
        </div>
      </div>

      <div className="w-screen sm:w-auto sm:self-center pb-16 sm:pb-24">
        <div className="flex flex-col border-y border-black py-4">
          {trackActives.map((track, ti) => (
            <div
              key={ti}
              className="flex justify-center sm:justify-start sm:gap-1"
            >
              {track.map((active, si) => (
                <div
                  key={si}
                  className="group w-[6vw] h-[6vw] sm:w-8 sm:h-8 p-0.5 cursor-pointer select-none"
                  onMouseDown={() => {
                    const noteAtom = sequence.atoms.tracks[ti].notes[si].active;
                    const next = !store.get(noteAtom);
                    store.set(noteAtom, next);
                    isDragging.current = true;
                    dragValue.current = next;
                  }}
                  onMouseEnter={() => {
                    if (!isDragging.current) return;
                    const noteAtom = sequence.atoms.tracks[ti].notes[si].active;
                    store.set(noteAtom, dragValue.current);
                  }}
                >
                  <div
                    className={[
                      "w-full h-full rounded-sm",
                      si === currentStep && active
                        ? "bg-red-800"
                        : active
                          ? "bg-black group-hover:bg-neutral-600"
                          : "bg-neutral-300 group-hover:bg-neutral-200",
                    ].join(" ")}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
