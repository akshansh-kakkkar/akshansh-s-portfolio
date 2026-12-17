import { videoLimit, videoType } from "@/lib/media-limits";

export async function uploadVideo(
  file: File,
  progress: (message: string) => void,
) {
  if (!videoType(file.type) || file.size > videoLimit)
    return Response.json(
      { error: "Choose an MP4 or WebM up to 50 MB" },
      { status: 413 },
    );
  const sign = await fetch("/api/admin?video=sign", {
    method: "POST",
    headers: { "x-video-size": String(file.size) },
    body: file.slice(0, 65536, file.type),
  });
  if (!sign.ok) return sign;
  const { cloud_name, fields } = await sign.json();
  const form = new FormData();
  for (const [key, value] of Object.entries(fields))
    form.append(key, String(value));
  form.append("file", file);
  progress("Uploading video to Cloudinary…");
  const uploaded = await fetch(
    "https://api.cloudinary.com/v1_1/" +
      encodeURIComponent(cloud_name) +
      "/video/upload",
    { method: "POST", body: form, credentials: "omit" },
  );
  if (!uploaded.ok)
    return Response.json(
      {
        error:
          "Cloudinary rejected the video. Check the format and your account’s upload limit.",
      },
      { status: 400 },
    );
  progress("Checking video…");
  return fetch("/api/admin?video=verify", {
    method: "POST",
    body: fields.public_id,
  });
}
