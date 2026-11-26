import { v2 } from "cloudinary";
export const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
export const apiKey = process.env.CLOUDINARY_API_KEY;
const secret = process.env.CLOUDINARY_API_SECRET;
export const cloudReady = Boolean(cloudName && apiKey && secret);
export const cloud = v2;
if (cloudReady)
  cloud.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: secret,
    secure: true,
  });
export function mediaKind(bytes: Buffer) {
  const head = bytes.subarray(0, 12).toString("latin1");
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "image";
  if (
    head.startsWith("\x89PNG\r\n\x1a\n") ||
    (head.startsWith("RIFF") && head.endsWith("WEBP"))
  )
    return "image";
  if (
    head.slice(4, 8) === "ftyp" ||
    bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))
  )
    return "video";
  return null;
}
