"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
export function Asset({ src, alt }: { src: string; alt: string }) {
  if (!src) return null;
  return src.includes("/video/upload/") ? (
    <video controls playsInline preload="metadata" aria-label={alt} src={src} />
  ) : (
    <Image
      src={src}
      alt={alt}
      width={1200}
      height={900}
      sizes="(max-width:780px) 95vw, 42vw"
    />
  );
}
export function Album({ photos, title }: { photos: string[]; title: string }) {
  const [i, set] = useState(0),
    reduce = useReducedMotion();
  if (!photos.length) return null;
  return (
    <div className="album">
      <AnimatePresence initial={false}>
        <motion.div
          key={photos[i]}
          initial={reduce ? false : { opacity: 0, scale: 0.95, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
        >
          <Asset src={photos[i]} alt={title + " " + (i + 1)} />
        </motion.div>
      </AnimatePresence>
      {photos.length > 1 && (
        <div className="pager">
          <button
            aria-label="Previous photo"
            onClick={() => set((i + photos.length - 1) % photos.length)}
          >
            ←
          </button>
          <span aria-live="polite">
            {i + 1} / {photos.length}
          </span>
          <button
            aria-label="Next photo"
            onClick={() => set((i + 1) % photos.length)}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
export function Filter({
  tags,
  children,
}: {
  tags: string[];
  children: React.ReactNode[];
}) {
  const [choice, select] = useState("");
  return (
    <>
      <div className="filters">
        {["", ...new Set(tags.filter(Boolean))].map((t) => (
          <button key={t} aria-pressed={t === choice} onClick={() => select(t)}>
            {t || "All"}
          </button>
        ))}
      </div>
      <div className="archive">
        {children.filter((_, i) => !choice || tags[i] === choice)}
      </div>
    </>
  );
}
