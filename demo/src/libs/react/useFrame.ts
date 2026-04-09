import { useEffect, useLayoutEffect, useRef } from "react";

export const useFrame = (callback: (delta: number) => void) => {
  const callbackRef = useRef(callback);
  useLayoutEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    let rafId: number;
    let last: number | null = null;

    const loop = (now: number) => {
      const delta = last !== null ? (now - last) / 1000 : 0;
      last = now;
      callbackRef.current(delta);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);
};
