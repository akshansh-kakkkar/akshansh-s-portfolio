"use client";
import { useRef, useState } from "react";
import {
  Portrait,
  centered,
  orientation,
  type Crop,
  type Framing,
} from "@/components/Portrait";
import { Button } from "@/components/ui/button";

const ranges = [
  ["zoom", "Zoom", 100, 300],
  ["x", "Horizontal", 0, 100],
  ["y", "Vertical", 0, 100],
  ["rotation", "Rotation", -180, 180],
  ["brightness", "Brightness", 50, 150],
  ["contrast", "Contrast", 50, 150],
  ["saturation", "Saturation", 0, 200],
] as const;
export function FramingEditor({
  src,
  value = centered,
  change,
}: {
  src: string;
  value?: Framing;
  change: (v: Framing) => void;
}) {
  const [phone, select] = useState(false),
    [original, compare] = useState(false),
    [grid, showGrid] = useState(false);
  const { mobile, ...base } = value;
  const current = phone && mobile ? mobile : base;
  function apply(c: Crop) {
    compare(false);
    change(phone ? { ...base, mobile: c } : { ...c, mobile });
  }
  const drag = useRef<{
    start: Crop;
    left: number;
    top: number;
    dx: number;
    dy: number;
    id: number;
  } | null>(null);
  const clamp = (v: number) => Math.round(Math.min(100, Math.max(0, v)));
  return (
    <div className="crop-panel">
      <div className="tools">
        {["Desktop", "Mobile"].map((name, i) => (
          <Button
            key={name}
            type="button"
            aria-pressed={phone === !!i}
            variant={phone === !!i ? "default" : "outline"}
            onClick={() => {
              select(!!i);
              compare(false);
            }}
          >
            {name}
          </Button>
        ))}
        {phone &&
          (mobile ? (
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                change(base);
                compare(false);
              }}
            >
              Use desktop settings
            </Button>
          ) : (
            <small>Following desktop until you edit</small>
          ))}
      </div>
      <div className="framing-editor">
        <div>
          <div
            className={"portrait-window" + (grid ? " guide" : "")}
            onPointerDown={(e) => {
              if (
                original ||
                !e.isPrimary ||
                e.button !== 0 ||
                e.currentTarget.closest("fieldset:disabled")
              )
                return;
              const img = e.currentTarget.querySelector("img");
              if (!img?.naturalWidth) return;
              const { width, height } = e.currentTarget.getBoundingClientRect();
              const aspect = img.naturalWidth / img.naturalHeight,
                scale = current.zoom / 100;
              drag.current = {
                start: current,
                left: e.clientX,
                top: e.clientY,
                dx: Math.max(width, height * aspect) * scale - width,
                dy: Math.max(height, width / aspect) * scale - height,
                id: e.pointerId,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              // Invert rotation and flips so dragging follows the pointer.
              const { cos, sin, sx, sy } = orientation(d.start);
              const x = e.clientX - d.left,
                y = e.clientY - d.top;
              apply({
                ...d.start,
                x:
                  d.dx > 1
                    ? clamp(d.start.x - ((cos * x + sin * y) * 100) / sx / d.dx)
                    : d.start.x,
                y:
                  d.dy > 1
                    ? clamp(d.start.y - ((cos * y - sin * x) * 100) / sy / d.dy)
                    : d.start.y,
              });
            }}
            onLostPointerCapture={() => (drag.current = null)}
          >
            <Portrait
              src={src}
              alt="Hero portrait preview"
              framing={original ? centered : current}
              editor
            />
          </div>
          <div className="tools crop-actions">
            <Button
              type="button"
              variant="outline"
              aria-pressed={grid}
              onClick={() => showGrid(!grid)}
            >
              Grid
            </Button>
            <Button
              type="button"
              variant="outline"
              aria-pressed={original}
              onClick={() => compare(!original)}
            >
              {original ? "Show edits" : "Show original"}
            </Button>
          </div>
          <p>
            {original
              ? "Original preview. Your edits are kept."
              : "Drag to reposition. Zoom in for more room."}
          </p>
        </div>
        <div>
          {ranges.map(([k, label, min, max]) => {
            const n = current[k] ?? (k === "rotation" ? 0 : 100);
            return (
              <label key={k}>
                <span>
                  {label}
                  <b>
                    {n}
                    {k === "rotation" ? "°" : "%"}
                  </b>
                </span>
                <input
                  type="range"
                  aria-label={label}
                  min={min}
                  max={max}
                  value={n}
                  onChange={(e) =>
                    apply({ ...current, [k]: e.currentTarget.valueAsNumber })
                  }
                />
              </label>
            );
          })}
          <div className="tools crop-actions">
            {(["flipX", "flipY"] as const).map((k) => (
              <Button
                key={k}
                type="button"
                variant="outline"
                aria-pressed={!!current[k]}
                onClick={() => apply({ ...current, [k]: !current[k] })}
              >
                {k === "flipX" ? "Flip horizontal" : "Flip vertical"}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => apply(centered)}
            >
              Reset framing
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
