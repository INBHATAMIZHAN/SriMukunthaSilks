import { useRef } from "react";
import { AlertCircle, RefreshCcw, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

const TIPS_GOOD = [
  "Use a full-body photo",
  "Stand straight, facing the camera",
  "Ensure your entire body is visible",
  "Use good, even lighting",
];
const TIPS_AVOID = [
  "Avoid heavily obstructing clothes",
  "Avoid group photos",
  "Avoid extremely blurry images",
];

export function PhotoUploadStep({
  previewUrl,
  error,
  onFile,
  onClear,
  onGenerate,
}: {
  previewUrl: string | null;
  error: string | null;
  onFile: (file: File) => void;
  onClear: () => void;
  onGenerate: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        {previewUrl ? (
          <div className="overflow-hidden rounded-2xl border border-gold/30">
            <img
              src={previewUrl}
              alt="Your uploaded photo"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gold/40 bg-cream/50 text-center transition-colors hover:border-gold"
          >
            <Upload className="h-8 w-8 text-maroon/60" />
            <span className="text-sm font-medium text-maroon">Tap to upload a full-body photo</span>
            <span className="text-xs text-muted-foreground">JPG, PNG or WEBP · up to 10MB</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = "";
          }}
        />

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex gap-3">
          {previewUrl && (
            <Button variant="outline" className="flex-1 gap-2" onClick={onClear}>
              <RefreshCcw className="h-4 w-4" /> Retake / Change Photo
            </Button>
          )}
          <Button
            className="flex-1 gap-2 bg-maroon-deep text-cream hover:bg-maroon"
            disabled={!previewUrl}
            onClick={onGenerate}
          >
            <Sparkles className="h-4 w-4" /> Generate Try-On
          </Button>
        </div>
      </div>

      <div className="rounded-2xl bg-cream/60 p-6">
        <p className="text-[0.6rem] tracking-[0.3em] text-maroon/60 uppercase">For Best Results</p>
        <ul className="mt-4 space-y-2">
          {TIPS_GOOD.map((t) => (
            <li key={t} className="flex items-start gap-2 text-sm text-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /> {t}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[0.6rem] tracking-[0.3em] text-maroon/60 uppercase">Please Avoid</p>
        <ul className="mt-4 space-y-2">
          {TIPS_AVOID.map((t) => (
            <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-maroon/40" /> {t}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Your photo is sent to our AI provider to create this preview. This app does not save your
          photo; the provider's privacy and retention terms apply.
        </p>
      </div>
    </div>
  );
}
