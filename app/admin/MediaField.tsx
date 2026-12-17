"use client";
import Image from "next/image";
import { useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Entry } from "@/lib/content";

const images = "image/png,image/jpeg,image/webp";
export function MediaField({
  title,
  value,
  library,
  onChange,
  upload,
  imageOnly = false,
  append = false,
  children,
}: {
  title: string;
  value: string;
  library: Entry[];
  onChange: (url: string) => void;
  upload: (file: File, assign: (url: string) => void) => void;
  imageOnly?: boolean;
  append?: boolean;
  children?: React.ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const choices = library.filter(
    (p) => p.media && (!imageOnly || p.media.includes("/image/")),
  );
  const label = append
    ? "Upload to gallery"
    : value
      ? "Replace file"
      : imageOnly
        ? "Upload image"
        : "Upload image or video";
  return (
    <div className="media-field" role="group" aria-label={title}>
      <strong>{title}</strong>
      {children ??
        (value &&
          (value.includes("/video/") ? (
            <video src={value} controls preload="metadata" aria-label={title} />
          ) : (
            <Image
              unoptimized
              src={value}
              alt={title + " preview"}
              width={220}
              height={130}
            />
          )))}
      <div className="tools">
        <input
          hidden
          type="file"
          ref={input}
          aria-label={"Upload " + title}
          accept={imageOnly ? images : images + ",video/mp4,video/webm"}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) upload(f, onChange);
          }}
        />
        <Button type="button" onClick={() => input.current?.click()}>
          <Upload />
          {label}
        </Button>
        {choices.length > 0 && (
          <select
            aria-label={title + " from library"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          >
            <option disabled value="">
              Choose from library
            </option>
            {value && !choices.some((p) => p.media === value) && (
              <option value={value}>Current file</option>
            )}
            {choices.map((p) => (
              <option key={p.id} value={p.media}>
                {p.title}
              </option>
            ))}
          </select>
        )}
        {value && !append && (
          <Button type="button" variant="outline" onClick={() => onChange("")}>
            Remove
          </Button>
        )}
      </div>
      <small>
        JPG, PNG, WebP up to 4 MB{!imageOnly && " · MP4 or WebM up to 50 MB"} ·
        Public upload
      </small>
    </div>
  );
}
