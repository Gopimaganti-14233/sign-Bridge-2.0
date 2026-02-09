"use client";

import { useRef, useCallback, useEffect } from "react";
import { useGestureStore } from "@/stores/gesture-store";
import type { HandLandmarker } from "@mediapipe/tasks-vision";
import type { HandLandmark } from "@/types/ml";

export function useGestureRecognition(
  landmarker: HandLandmarker | null,
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const { isDetecting, setPrediction, clearPrediction, setModelLoaded } =
    useGestureStore();

  const drawLandmarks = useCallback(
    (landmarks: HandLandmark[], width: number, height: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = width;
      canvas.height = height;
      ctx.clearRect(0, 0, width, height);

      // Import and draw
      import("@/lib/ml/hand-landmark-utils").then(({ drawHandLandmarks }) => {
        drawHandLandmarks(ctx, landmarks, width, height, "#00ff00");
      });
    },
    [canvasRef]
  );

  const detect = useCallback(async () => {
    if (!landmarker || !videoRef.current || !isDetecting) return;

    const video = videoRef.current;
    if (video.readyState < 2) {
      animationRef.current = requestAnimationFrame(detect);
      return;
    }

    const now = performance.now();
    // Throttle to ~15fps
    if (now - lastTimeRef.current < 66) {
      animationRef.current = requestAnimationFrame(detect);
      return;
    }
    lastTimeRef.current = now;

    try {
      const results = landmarker.detectForVideo(video, now);

      if (results.landmarks && results.landmarks.length > 0) {
        const handLandmarks = results.landmarks[0] as HandLandmark[];
        drawLandmarks(handLandmarks, video.videoWidth, video.videoHeight);

        // Try TF.js classification
        try {
          const { normalizeLandmarks } = await import(
            "@/lib/ml/hand-landmark-utils"
          );
          const features = normalizeLandmarks(handLandmarks);

          if (features.length > 0) {
            const { loadGestureModel, predict } = await import(
              "@/lib/ml/tensorflow"
            );
            const model = await loadGestureModel();
            const result = await predict(model, features);

            if (result.confidence > 0.7) {
              setPrediction(result.label, result.confidence);
            }
          }
        } catch {
          // Model not available — still show hand tracking
          // Use a simple heuristic based on landmark positions
          const label = getSimpleGestureLabel(handLandmarks);
          if (label) {
            setPrediction(label, 0.8);
          }
        }
      } else {
        clearPrediction();
        // Clear canvas
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext("2d");
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    } catch {
      // Ignore detection errors
    }

    animationRef.current = requestAnimationFrame(detect);
  }, [
    landmarker,
    videoRef,
    canvasRef,
    isDetecting,
    setPrediction,
    clearPrediction,
    drawLandmarks,
  ]);

  useEffect(() => {
    if (isDetecting && landmarker) {
      animationRef.current = requestAnimationFrame(detect);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isDetecting, landmarker, detect]);

  return { detect };
}

// Simple heuristic for demo when model is not available
function getSimpleGestureLabel(landmarks: HandLandmark[]): string | null {
  if (landmarks.length < 21) return null;

  // Check if fingers are extended by comparing tip y to pip y
  const tipIndices = [4, 8, 12, 16, 20];
  const pipIndices = [3, 6, 10, 14, 18];

  let extendedCount = 0;
  for (let i = 0; i < tipIndices.length; i++) {
    const tip = landmarks[tipIndices[i]];
    const pip = landmarks[pipIndices[i]];
    if (tip.y < pip.y) extendedCount++;
  }

  // Very simple gesture detection for demo
  if (extendedCount === 0) return "Fist";
  if (extendedCount === 5) return "Open Hand";
  if (extendedCount === 1 && landmarks[8].y < landmarks[6].y) return "Point";
  if (extendedCount === 2) return "Peace";

  return null;
}
