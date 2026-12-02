import { Heart, RefreshCcw, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomer } from "@/lib/customer-context";
import { useStore } from "@/lib/store";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import type { TryOnResult } from "@/lib/tryon/types";
import { useNavigate } from "@tanstack/react-router";

export function ResultStep({
  result,
  errorMessage,
  onRegenerate,
  onTryAnother,
  onChangePhoto,
  sareeId,
  sareeSize,
  mode,
}: {
  result: TryOnResult | null;
  errorMessage: string | null;
  onRegenerate: () => void;
  onTryAnother: () => void;
  onChangePhoto: () => void;
  sareeId: string;
  sareeSize: string;
  mode: "photo" | "measurements" | null;
}) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const { customer } = useCustomer();
  const navigate = useNavigate();

  if (errorMessage) {
    return (
      <div className="flex flex-col items-center gap-6 py-16 text-center">
        <p className="max-w-sm text-sm text-muted-foreground">{errorMessage}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button className="bg-maroon-deep text-cream hover:bg-maroon" onClick={onRegenerate}>
            Try Again
          </Button>
          <Button variant="outline" onClick={onChangePhoto}>
            {mode === "measurements" ? "Edit Measurements" : "Choose Another Photo"}
          </Button>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div>
      <div className="text-center">
        <h3 className="font-display text-2xl text-maroon">Your AI Saree Preview</h3>
        {result.isDemo && (
          <p className="mx-auto mt-2 max-w-md text-[0.65rem] tracking-wide text-maroon/50">
            Preview mode — connect an AI provider to generate photoreal results.
          </p>
        )}
      </div>

      <div className="mx-auto mt-6 max-w-sm">
        {result.sourceImageUrl ? (
          <BeforeAfterSlider beforeSrc={result.sourceImageUrl} afterSrc={result.imageUrl} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gold/30">
            <img
              src={result.imageUrl}
              alt="AI saree preview"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        )}
      </div>

      <p className="mx-auto mt-4 max-w-sm text-center text-[0.65rem] leading-relaxed text-muted-foreground">
        AI Preview — Visual representation only. Actual color, drape, and fit may vary slightly.
      </p>

      <div className="mx-auto mt-6 flex max-w-sm flex-wrap justify-center gap-3">
        <Button variant="outline" className="gap-2" onClick={() => toggleWish(sareeId)}>
          <Heart className={`h-4 w-4 ${wishlist.includes(sareeId) ? "fill-current" : ""}`} />
          {wishlist.includes(sareeId) ? "Wishlisted" : "Wishlist"}
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => addToCart(sareeId, sareeSize)}>
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </Button>
        <Button
          className="gap-2 bg-maroon-deep text-cream hover:bg-maroon"
          onClick={() => {
            addToCart(sareeId, sareeSize);
            void navigate(
              customer ? { to: "/checkout" } : { to: "/login", search: { redirect: "/checkout" } },
            );
          }}
        >
          <Zap className="h-4 w-4" /> Buy Now
        </Button>
      </div>

      <div className="mx-auto mt-4 flex max-w-sm flex-wrap justify-center gap-3">
        <Button variant="ghost" className="gap-2 text-maroon" onClick={onRegenerate}>
          <Sparkles className="h-4 w-4" /> Regenerate
        </Button>
        <Button variant="ghost" className="gap-2 text-maroon" onClick={onChangePhoto}>
          <RefreshCcw className="h-4 w-4" />
          {mode === "measurements" ? "Edit Measurements" : "Change Photo"}
        </Button>
        <Button variant="ghost" className="gap-2 text-maroon" onClick={onTryAnother}>
          Try Another Saree
        </Button>
      </div>
    </div>
  );
}
