import { z } from "zod";
import { DateTime, IANAZone } from "luxon";
import { email, link, password, webUrl } from "./validations";
import { slugify } from "./content";
import type { Field } from "./admin-config";
const allowedImage = z
  .string()
  .refine(
    (s) =>
      /^\/images\/[\w.-]+$/.test(s) ||
      /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\//.test(s),
    "Use a Cloudinary image URL or a project image",
  );
const allowedVideo = z
  .string()
  .refine(
    (s) => /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\//.test(s),
    "Use a Cloudinary video URL",
  );
const identifier = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
export function fieldData(fields: Field[], form: FormData) {
  const values: Record<string, unknown> = {};
  const zone = z.string().parse(form.get("timezone") ?? "Australia/Sydney");
  for (const f of fields) {
    const raw = String(form.get(f.key) ?? "").trim();
    if (f.type === "checkbox") {
      values[f.key] = raw === "on";
      continue;
    }
    if (f.type === "multi") {
      values[f.key] = z.array(identifier).max(100).parse(form.getAll(f.key));
      continue;
    }
    if (!raw && !f.required) {
      values[f.key] = ["datetime-local", "relation"].includes(f.type || "")
        ? null
        : f.type === "number"
          ? 0
          : "";
      continue;
    }
    const source = f.type === "password" ? String(form.get(f.key) ?? "") : raw;
    let result: unknown = z
      .string()
      .min(1, "Enter " + f.label)
      .max(f.type === "textarea" ? 60_000 : 1000)
      .parse(source);
    if (f.type === "slug")
      result = z.string().min(1).max(100).parse(slugify(raw));
    if (f.type === "email") result = email.parse(raw);
    if (f.type === "password") result = password.parse(source);
    if (f.type === "number")
      result = z.coerce.number().int().min(0).max(100_000_000).parse(raw);
    if (f.type === "color")
      result = z
        .string()
        .regex(/^#[a-fA-F0-9]{6}$/)
        .parse(raw);
    if (f.type === "url") result = webUrl.parse(raw);
    if (f.type === "link") result = link.parse(raw);
    if (f.type === "messenger")
      result = webUrl
        .refine(
          (x) =>
            ["m.me", "www.messenger.com", "messenger.com"].includes(
              new URL(x).hostname,
            ),
          "Enter a verified Messenger URL",
        )
        .parse(raw);
    if (f.type === "image") result = allowedImage.parse(raw);
    if (f.type === "video") result = allowedVideo.parse(raw);
    if (f.type === "media")
      result = (
        form.get("mediaType") === "video" ? allowedVideo : allowedImage
      ).parse(raw);
    if (f.type === "relation") result = identifier.parse(raw);
    if (f.type === "select") result = z.enum(f.options!).parse(raw);
    if (f.type === "timezone")
      result = z
        .string()
        .refine(IANAZone.isValidZone, "Enter a valid IANA time zone")
        .parse(raw);
    if (f.type === "datetime-local") {
      const dt = DateTime.fromISO(raw, { zone });
      if (
        !dt.isValid ||
        dt.toFormat("yyyy-MM-dd'T'HH:mm") !== raw ||
        dt.getPossibleOffsets().length !== 1
      )
        throw new Error("Select an unambiguous local date and time.");
      result = dt.toJSDate();
    }
    if (f.key === "socialLinks")
      result = raw
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => webUrl.parse(x))
        .join("\n");
    values[f.key] = result;
  }
  return values;
}
