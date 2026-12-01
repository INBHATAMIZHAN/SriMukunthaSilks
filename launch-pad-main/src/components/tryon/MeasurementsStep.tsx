import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AGE_RANGES, BODY_SHAPES, SKIN_TONES, type TryOnMeasurements } from "@/lib/tryon/types";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.6rem] tracking-[0.2em] text-maroon/60 uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold";

export function MeasurementsStep({
  value,
  onChange,
  onGenerate,
}: {
  value: TryOnMeasurements;
  onChange: (v: TryOnMeasurements) => void;
  onGenerate: () => void;
}) {
  const set = <K extends keyof TryOnMeasurements>(key: K, v: TryOnMeasurements[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-gold/30 bg-cream/50 p-6 sm:p-8">
        <h3 className="font-display text-xl text-maroon">Create Your AI Model</h3>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Height">
            <div className="flex gap-2">
              <input
                type="number"
                className={inputClass}
                value={value.heightFt}
                min={3}
                max={8}
                onChange={(e) => set("heightFt", Number(e.target.value))}
                aria-label="Height (feet)"
              />
              <span className="self-center text-xs text-muted-foreground">ft</span>
              <input
                type="number"
                className={inputClass}
                value={value.heightIn}
                min={0}
                max={11}
                onChange={(e) => set("heightIn", Number(e.target.value))}
                aria-label="Height (inches)"
              />
              <span className="self-center text-xs text-muted-foreground">in</span>
            </div>
          </Field>

          <Field label="Weight (optional)">
            <div className="flex gap-2">
              <input
                type="number"
                className={inputClass}
                value={value.weightKg ?? ""}
                placeholder="60"
                onChange={(e) =>
                  set("weightKg", e.target.value ? Number(e.target.value) : undefined)
                }
              />
              <span className="self-center text-xs text-muted-foreground">kg</span>
            </div>
          </Field>
        </div>

        <div className="mt-6">
          <span className="mb-2 block text-[0.6rem] tracking-[0.2em] text-maroon/60 uppercase">
            Body Shape
          </span>
          <div className="flex flex-wrap gap-2">
            {BODY_SHAPES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => set("bodyShape", s.value)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs transition-colors",
                  value.bodyShape === s.value
                    ? "border-maroon-deep bg-maroon-deep text-cream"
                    : "border-gold/40 text-maroon hover:border-gold",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <details className="mt-6 group">
          <summary className="cursor-pointer text-[0.6rem] tracking-[0.2em] text-maroon/60 uppercase">
            Optional Measurements
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Bust (cm)">
              <input
                type="number"
                className={inputClass}
                value={value.bustCm ?? ""}
                onChange={(e) => set("bustCm", e.target.value ? Number(e.target.value) : undefined)}
              />
            </Field>
            <Field label="Waist (cm)">
              <input
                type="number"
                className={inputClass}
                value={value.waistCm ?? ""}
                onChange={(e) =>
                  set("waistCm", e.target.value ? Number(e.target.value) : undefined)
                }
              />
            </Field>
            <Field label="Hip (cm)">
              <input
                type="number"
                className={inputClass}
                value={value.hipCm ?? ""}
                onChange={(e) => set("hipCm", e.target.value ? Number(e.target.value) : undefined)}
              />
            </Field>
            <Field label="Shoulder (cm)">
              <input
                type="number"
                className={inputClass}
                value={value.shoulderCm ?? ""}
                onChange={(e) =>
                  set("shoulderCm", e.target.value ? Number(e.target.value) : undefined)
                }
              />
            </Field>
          </div>
        </details>

        <div className="mt-6">
          <span className="mb-2 block text-[0.6rem] tracking-[0.2em] text-maroon/60 uppercase">
            Skin Tone (optional)
          </span>
          <div className="flex flex-wrap gap-2">
            {SKIN_TONES.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-label={t.label}
                onClick={() => set("skinTone", value.skinTone === t.value ? undefined : t.value)}
                className={cn(
                  "h-8 w-8 rounded-full border-2 transition-transform",
                  value.skinTone === t.value
                    ? "scale-110 border-gold"
                    : "border-transparent hover:scale-105",
                )}
                style={{ backgroundColor: t.swatch }}
              />
            ))}
          </div>
        </div>

        <div className="mt-6">
          <span className="mb-2 block text-[0.6rem] tracking-[0.2em] text-maroon/60 uppercase">
            Age Range (optional)
          </span>
          <div className="flex flex-wrap gap-2">
            {AGE_RANGES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => set("ageRange", value.ageRange === a ? undefined : a)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs transition-colors",
                  value.ageRange === a
                    ? "border-maroon-deep bg-maroon-deep text-cream"
                    : "border-gold/40 text-maroon hover:border-gold",
                )}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          This preview is an AI-generated visualization and may not exactly represent your real body
          shape or the actual saree fit.
        </p>

        <Button
          className="mt-6 w-full gap-2 bg-maroon-deep text-cream hover:bg-maroon"
          onClick={onGenerate}
        >
          <Sparkles className="h-4 w-4" /> Generate My Preview
        </Button>
      </div>
    </div>
  );
}
