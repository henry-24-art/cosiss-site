"use client";
import { useEffect, useRef } from "react";
import { startNeuralNetwork, type NeuralOptions } from "../../lib/neural-network";

/** Decorative neural-network canvas. Put it inside a `relative` hero and size it to fill, e.g.
 *  <NeuralNetwork className="absolute inset-0 -z-10 h-full w-full opacity-70" />
 *  It starts after mount, so it never delays the headline (the LCP element). Hidden from assistive tech. */
export function NeuralNetwork({ className = "", ...options }: NeuralOptions & { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return startNeuralNetwork(canvas, options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
