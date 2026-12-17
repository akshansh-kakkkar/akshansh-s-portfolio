import Image from "next/image";
import type { Site } from "@/lib/content";
export type Framing = NonNullable<Site["framing"]>;
export type Crop = NonNullable<Framing["mobile"]>;
export const centered: Crop = { x: 50, y: 50, zoom: 100 };
export function orientation(c: Crop) {
  const angle = ((c.rotation ?? 0) * Math.PI) / 180,
    cos = Math.cos(angle),
    sin = Math.sin(angle);
  // Cover the corners of the 500 × 520 frame at every rotation.
  const scale = Math.abs(cos) + 1.04 * Math.abs(sin);
  return {
    cos,
    sin,
    sx: c.flipX ? -scale : scale,
    sy: c.flipY ? -scale : scale,
  };
}
function variables(c: Crop, key: string) {
  const { sx, sy } = orientation(c);
  return {
    [key + "focus"]: c.x + "% " + c.y + "%",
    [key + "zoom"]: "scale(" + c.zoom / 100 + ")",
    [key + "turn"]:
      "rotate(" + (c.rotation ?? 0) + "deg) scale(" + sx + "," + sy + ")",
    [key + "color"]:
      "brightness(" +
      (c.brightness ?? 100) +
      "%) contrast(" +
      (c.contrast ?? 100) +
      "%) saturate(" +
      (c.saturation ?? 100) +
      "%)",
  };
}
export function Portrait({
  src,
  alt,
  framing = centered,
  editor = false,
}: {
  src: string;
  alt: string;
  framing?: Framing;
  editor?: boolean;
}) {
  // The silhouette is registered to this photo and crop only.
  const matches = (crop: Crop) =>
    crop.x === 100 && crop.y === 67 && crop.zoom === 123 &&
    !crop.rotation && !crop.flipX && !crop.flipY;
  const breakout = !editor &&
    src.endsWith("/dbdbbcce-2ff6-4d29-9c10-9968cd3c2aa6.jpg") &&
    matches(framing) && matches(framing.mobile ?? framing);
  return (
    <div
      data-breakout={breakout || undefined}
      className="photo-transform"
      style={
        {
          ...variables(framing, "--base-"),
          ...variables(framing.mobile ?? framing, "--phone-"),
        } as React.CSSProperties
      }
    >
      <Image
        src={src}
        alt={alt}
        draggable={false}
        loading="eager"
        width={1000}
        height={1040}
        sizes="(max-width:760px) 100vw, 60vw"
        unoptimized={editor}
        style={{
          width: "100%",
          height: "100%",
          maxHeight: "none",
          borderRadius: 0,
          objectFit: "cover",
          objectPosition: "var(--focus)",
          transformOrigin: "var(--focus)",
          transform: "var(--zoom)",
        }}
      />
    </div>
  );
}
