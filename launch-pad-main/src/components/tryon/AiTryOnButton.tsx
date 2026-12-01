import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function AiTryOnButton({
  onClick,
  className,
  compact = false,
}: {
  onClick: (e: React.MouseEvent) => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group/tryon inline-flex items-center justify-center gap-2 rounded-full border border-gold/50 bg-maroon-deep px-4 py-2.5 text-[0.62rem] font-medium tracking-[0.2em] text-cream uppercase transition-all duration-300 hover:bg-gold hover:text-maroon-deep hover:shadow-[0_0_0_1px_theme(colors.gold)]",
        compact && "px-3 py-2 text-[0.55rem]",
        className,
      )}
    >
      <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold transition-colors group-hover/tryon:text-maroon-deep" />
      AI Try Saree
    </button>
  );
}
