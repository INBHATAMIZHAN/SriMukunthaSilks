import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, X } from "lucide-react";
import { useTryOn } from "@/hooks/use-tryon";
import { ChooseModeStep } from "./ChooseModeStep";
import { PhotoUploadStep } from "./PhotoUploadStep";
import { MeasurementsStep } from "./MeasurementsStep";
import { GeneratingStep } from "./GeneratingStep";
import { ResultStep } from "./ResultStep";
import { inr, sarees, type Saree } from "@/data/sarees";
import type { TryOnSareeRef } from "@/lib/tryon/types";

export function catalogSareeToTryOnRef(s: Saree): TryOnSareeRef {
  return {
    id: s.id,
    title: s.title,
    price: s.price,
    discountPrice: s.discountPrice,
    fabric: s.fabric,
    color: s.color,
    category: s.category,
    mainImage: s.mainImage,
    galleryImages: s.galleryImages,
    sizes: s.sizes,
    tryOnReferenceImage: s.tryOnReferenceImage,
  };
}

export function TryOnModal({ saree, onClose }: { saree: TryOnSareeRef; onClose: () => void }) {
  const tryOn = useTryOn(saree);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const canGoBack = tryOn.screen === "photo" || tryOn.screen === "measurements";
  const otherSarees = sarees.filter((s) => s.tryOnEnabled && s.id !== tryOn.saree.id).slice(0, 8);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col bg-cream"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gold/20 bg-cream/95 px-5 py-4 backdrop-blur-sm sm:px-8">
        <div className="flex items-center gap-3">
          {canGoBack && (
            <button
              onClick={tryOn.reset}
              className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-maroon transition-colors hover:bg-gold/10"
              aria-label="Back"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <div>
            <p className="font-display text-lg leading-none text-maroon sm:text-xl">
              AI SAREE TRY-ON
            </p>
            <p className="mt-1 hidden text-xs text-muted-foreground sm:block">
              See how this saree may look on you before you buy.
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-maroon transition-colors hover:bg-gold/10"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
          {/* Selected saree summary */}
          <div className="mb-10 flex flex-col gap-5 rounded-3xl bg-card p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
            <img
              src={tryOn.saree.mainImage}
              alt={tryOn.saree.title}
              className="h-40 w-full rounded-2xl object-cover sm:h-28 sm:w-24"
            />
            <div className="flex-1">
              <p className="text-[0.55rem] tracking-[0.3em] text-maroon/55 uppercase">
                {tryOn.saree.category}
              </p>
              <h2 className="mt-1 font-display text-xl text-maroon">{tryOn.saree.title}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="font-display text-lg text-gilded">
                  {inr(tryOn.saree.discountPrice ?? tryOn.saree.price)}
                </span>
                <span>{tryOn.saree.fabric}</span>
                <span>{tryOn.saree.color}</span>
              </div>
            </div>
            {tryOn.screen !== "choose" && (
              <button
                onClick={() => setShowPicker(true)}
                className="self-start rounded-full border border-gold/40 px-4 py-2 text-[0.6rem] tracking-[0.2em] text-maroon uppercase transition-colors hover:bg-gold/10 sm:self-center"
              >
                Try Another Saree
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">
            {showPicker ? (
              <motion.div
                key="picker"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="mb-4 text-center font-display text-xl text-maroon">
                  Choose Another Saree
                </h3>
                <p className="mb-6 text-center text-xs text-muted-foreground">
                  Your uploaded photo or measurements will be reused automatically.
                </p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {otherSarees.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setShowPicker(false);
                        tryOn.tryAnotherSaree(catalogSareeToTryOnRef(s));
                      }}
                      className="group overflow-hidden rounded-2xl border border-gold/20 text-left transition-colors hover:border-gold"
                    >
                      <img
                        src={s.mainImage}
                        alt={s.title}
                        className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="p-3">
                        <p className="truncate text-xs font-medium text-maroon">{s.title}</p>
                        <p className="text-[0.65rem] text-muted-foreground">
                          {inr(s.discountPrice ?? s.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setShowPicker(false)}
                    className="text-xs tracking-wide text-maroon/60 underline underline-offset-4"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={tryOn.screen}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
              >
                {tryOn.screen === "choose" && (
                  <ChooseModeStep
                    onChoose={(mode) => {
                      tryOn.setMode(mode);
                      tryOn.setScreen(mode);
                    }}
                  />
                )}
                {tryOn.screen === "photo" && (
                  <PhotoUploadStep
                    previewUrl={tryOn.photoPreviewUrl}
                    error={tryOn.photoError}
                    onFile={tryOn.validateAndSetPhoto}
                    onClear={tryOn.clearPhoto}
                    onGenerate={tryOn.generate}
                  />
                )}
                {tryOn.screen === "measurements" && (
                  <MeasurementsStep
                    value={tryOn.measurements}
                    onChange={tryOn.setMeasurements}
                    onGenerate={tryOn.generate}
                  />
                )}
                {tryOn.screen === "generating" && <GeneratingStep stage={tryOn.stage} />}
                {tryOn.screen === "result" && (
                  <ResultStep
                    result={tryOn.result}
                    errorMessage={tryOn.errorMessage}
                    onRegenerate={tryOn.generate}
                    onChangePhoto={() => {
                      tryOn.clearPhoto();
                      tryOn.setScreen(tryOn.mode ?? "choose");
                    }}
                    onTryAnother={() => setShowPicker(true)}
                    sareeId={tryOn.saree.id}
                    sareeSize={tryOn.saree.sizes?.[0] ?? "5.5m"}
                    mode={tryOn.mode}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}
