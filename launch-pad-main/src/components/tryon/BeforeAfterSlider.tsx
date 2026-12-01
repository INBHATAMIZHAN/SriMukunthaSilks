import { useCallback, useRef, useState } from "react";
import { GripVertical } from "lucide-react";

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original Photo",
  afterLabel = "AI Saree Preview",
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(100, Math.max(0, pct)));
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[3/4] w-full touch-none select-none overflow-hidden rounded-2xl bg-black/10"
      onMouseDown={(e) => {
        dragging.current = true;
        updateFromClientX(e.clientX);
      }}
      onMouseMove={(e) => dragging.current && updateFromClientX(e.clientX)}
      onMouseUp={() => (dragging.current = false)}
      onMouseLeave={() => (dragging.current = false)}
      onTouchStart={(e) => e.touches[0] && updateFromClientX(e.touches[0].clientX)}
      onTouchMove={(e) => e.touches[0] && updateFromClientX(e.touches[0].clientX)}
    >
      <img
        src={afterSrc}
        alt={afterLabel}
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <img
        src={beforeSrc}
        alt={beforeLabel}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable={false}
      />

      <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[0.55rem] tracking-[0.15em] text-cream uppercase backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[0.55rem] tracking-[0.15em] text-cream uppercase backdrop-blur-sm">
        {afterLabel}
      </span>

      <div
        className="absolute inset-y-0 flex w-0 items-center justify-center"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute inset-y-0 w-0.5 bg-gold" />
        <div className="relative grid h-9 w-9 place-items-center rounded-full border border-gold bg-cream shadow-lg">
          <GripVertical className="h-4 w-4 text-maroon-deep" />
        </div>
      </div>
    </div>
  );
}
