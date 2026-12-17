import "server-only";
import { imageLimit, videoLimit, videoType } from "./media-limits";
import { v2 as cloud } from "cloudinary";
import { fileTypeFromBuffer } from "file-type";
export async function upload(req: Request) {
  const {
    CLOUDINARY_CLOUD_NAME: cloud_name,
    CLOUDINARY_API_KEY: api_key,
    CLOUDINARY_API_SECRET: api_secret,
  } = process.env;
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length > imageLimit)
    return Response.json(
      { error: "Use direct upload for videos over 4 MB" },
      { status: 413 },
    );
  const kind = await fileTypeFromBuffer(bytes).catch(() => null);
  if (
    !kind ||
    !["jpg", "png", "webp", "mp4", "webm"].includes(kind.ext) ||
    kind.mime !== req.headers.get("content-type")
  )
    return Response.json({ error: "Unsupported file" }, { status: 415 });
  if (!cloud_name || !api_key || !api_secret)
    return Response.json(
      { error: "Configure Cloudinary first" },
      { status: 503 },
    );
  const resource_type = kind.mime.startsWith("video") ? "video" : "image";
  cloud.config({ cloud_name, api_key, api_secret, secure: true });
  const result = await cloud.uploader.upload(
    "data:" + kind.mime + ";base64," + bytes.toString("base64"),
    {
      resource_type,
      public_id: "portfolio/" + crypto.randomUUID(),
      allowed_formats: ["jpg", "png", "webp", "mp4", "webm"],
      overwrite: false,
    },
  );
  return Response.json({ url: result.secure_url });
}

// Large uploads go directly to Cloudinary. Only the owner can request
// a signature, and the server checks the stored asset before returning a URL.
export async function videoUpload(req: Request, stage: string) {
  const {
    CLOUDINARY_CLOUD_NAME: cloud_name,
    CLOUDINARY_API_KEY: api_key,
    CLOUDINARY_API_SECRET: api_secret,
  } = process.env;
  const fail = (error: string, status = 400) =>
    Response.json({ error }, { status });
  if (stage === "sign") {
    const size = Number(req.headers.get("x-video-size"));
    if (!Number.isSafeInteger(size) || size <= 0 || size > videoLimit)
      return fail("Maximum video size is 50 MB", 413);
    const header = Buffer.from(await req.arrayBuffer());
    const kind = await fileTypeFromBuffer(header).catch(() => null);
    if (
      !kind ||
      !videoType(kind.mime) ||
      kind.mime !== req.headers.get("content-type") ||
      header.length !== Math.min(size, 65536)
    )
      return fail("Choose an MP4 or WebM video", 415);
    if (!cloud_name || !api_key || !api_secret)
      return fail("Configure Cloudinary first", 503);
    const params = {
      timestamp: Math.floor(Date.now() / 1000),
      public_id: "portfolio/" + crypto.randomUUID(),
      allowed_formats: "mp4,webm",
      overwrite: "false",
    };
    return Response.json({
      cloud_name,
      fields: {
        ...params,
        api_key,
        signature: cloud.utils.api_sign_request(params, api_secret),
      },
    });
  }
  if (stage !== "verify") return fail("Unknown upload step");
  const id = await req.text();
  if (!/^portfolio\/[a-f0-9-]{36}$/.test(id)) return fail("Invalid upload ID");
  if (!cloud_name || !api_key || !api_secret)
    return fail("Configure Cloudinary first", 503);
  cloud.config({ cloud_name, api_key, api_secret, secure: true });
  const asset = await cloud.api.resource(id, {
    resource_type: "video",
    type: "upload",
  });
  if (
    asset.public_id !== id ||
    asset.resource_type !== "video" ||
    !["mp4", "webm"].includes(asset.format) ||
    !Number.isSafeInteger(asset.bytes) ||
    asset.bytes < 1 ||
    asset.bytes > videoLimit
  )
    return fail("Expected an MP4 or WebM up to 50 MB", 415);
  return Response.json({ url: asset.secure_url });
}
