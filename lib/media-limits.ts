export const imageLimit = 4_000_000;
export const videoLimit = 50_000_000;
export const videoType = (mime: string) =>
  mime === "video/mp4" || mime === "video/webm";
