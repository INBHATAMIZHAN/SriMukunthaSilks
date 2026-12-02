import { useCallback, useRef, useState } from "react";
import { generateTryOn } from "@/lib/tryon/server-functions";
import { generateId } from "@/lib/tryon/uuid";
import type {
  GenerationStage,
  TryOnMeasurements,
  TryOnMode,
  TryOnResult,
  TryOnSareeRef,
} from "@/lib/tryon/types";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = () =>
      reject(new Error("We couldn't read that photo. Please choose another image and try again."));
    reader.readAsDataURL(file);
  });
}

function makeCacheKey(
  sareeId: string,
  mode: TryOnMode,
  photoFile: File | null,
  measurements: TryOnMeasurements,
): string {
  const input =
    mode === "photo" && photoFile
      ? `${photoFile.name}:${photoFile.size}:${photoFile.lastModified}`
      : JSON.stringify(measurements);
  return `${sareeId}:${mode}:${input}`;
}

function getSessionId(): string {
  if (typeof window === "undefined") return "server";
  const KEY = "sms_tryon_session";
  try {
    let id = window.sessionStorage.getItem(KEY);
    if (!id) {
      id = generateId();
      window.sessionStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return generateId();
  }
}

export type TryOnScreen = "choose" | "photo" | "measurements" | "generating" | "result";

const STAGE_SEQUENCE: GenerationStage[] = [
  "preparing",
  "understanding",
  "draping",
  "creating",
  "ready",
];

export function useTryOn(initialSaree: TryOnSareeRef) {
  const [saree, setSaree] = useState<TryOnSareeRef>(initialSaree);
  const [screen, setScreen] = useState<TryOnScreen>("choose");
  const [mode, setMode] = useState<TryOnMode | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<TryOnMeasurements>({
    heightFt: 5,
    heightIn: 4,
    bodyShape: "not_sure",
  });
  const [stage, setStage] = useState<GenerationStage>("idle");
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resultCache = useRef<Map<string, TryOnResult>>(new Map());

  const validateAndSetPhoto = useCallback((file: File) => {
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setPhotoFile(null);
      setPhotoPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setPhotoError(
        "Please upload a clear full-body photograph for a better virtual try-on result.",
      );
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoFile(null);
      setPhotoPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setPhotoError("That photo is a little too large. Please upload an image under 10 MB.");
      return;
    }
    setPhotoError(null);
    setPhotoFile(file);
    setPhotoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }, []);

  const clearPhoto = useCallback(() => {
    setPhotoFile(null);
    setPhotoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPhotoError(null);
  }, []);

  const runStageAnimation = useCallback(async () => {
    for (const s of STAGE_SEQUENCE.slice(0, -1)) {
      setStage(s);
      await new Promise((r) => setTimeout(r, 700));
    }
  }, []);

  const generateForSaree = useCallback(
    async (targetSaree: TryOnSareeRef) => {
      if (!mode) return;
      setScreen("generating");
      setErrorMessage(null);
      const stageAnim = runStageAnimation();

      try {
        const cacheKey = makeCacheKey(targetSaree.id, mode, photoFile, measurements);
        const cached = resultCache.current.get(cacheKey);
        let generated: TryOnResult;

        if (cached) {
          generated = cached;
        } else if (mode === "photo") {
          if (!photoFile)
            throw new Error(
              "Please upload a clear full-body photograph for a better virtual try-on result.",
            );
          const photoBase64 = await fileToBase64(photoFile);
          generated = await generateTryOn({
            data: {
              sareeId: targetSaree.id,
              mode: "photo",
              photoBase64,
              photoMimeType: photoFile.type,
              sessionId: getSessionId(),
            },
          });
        } else {
          generated = await generateTryOn({
            data: {
              sareeId: targetSaree.id,
              mode: "measurements",
              measurements,
              sessionId: getSessionId(),
            },
          });
        }

        resultCache.current.set(cacheKey, generated);
        await stageAnim;
        setStage("ready");
        setResult(generated);
        setScreen("result");
      } catch (err) {
        await stageAnim;
        setStage("error");
        setErrorMessage(
          err instanceof Error && err.message
            ? err.message
            : "Sorry, we couldn't create your preview right now. Please try again.",
        );
        setScreen("result");
      }
    },
    [mode, photoFile, measurements, runStageAnimation],
  );

  const generate = useCallback(() => generateForSaree(saree), [generateForSaree, saree]);

  const tryAnotherSaree = useCallback(
    (next: TryOnSareeRef) => {
      setSaree(next);
      setResult(null);
      setErrorMessage(null);
      setStage("idle");
      setScreen(mode ? "generating" : "choose");
      if (mode) void generateForSaree(next);
    },
    [mode, generateForSaree],
  );

  const reset = useCallback(() => {
    setScreen("choose");
    setMode(null);
    setResult(null);
    setErrorMessage(null);
    setStage("idle");
  }, []);

  return {
    saree,
    setSaree,
    screen,
    setScreen,
    mode,
    setMode,
    photoFile,
    photoPreviewUrl,
    photoError,
    validateAndSetPhoto,
    clearPhoto,
    measurements,
    setMeasurements,
    stage,
    result,
    errorMessage,
    generate,
    tryAnotherSaree,
    reset,
  };
}
