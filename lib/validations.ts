import { z } from "zod";
import { inquiryKinds, sponsorCategories } from "./content";
export const webUrl = z.url({ protocol: /^https$/ });
export const link = z.union([
  webUrl,
  z.string().regex(/^\/(?![/\\])[^\\\s]*$/),
]);
export const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const password = z
  .string()
  .min(14)
  .refine(
    (value) => Buffer.byteLength(value) <= 72,
    "Password must fit within 72 UTF-8 bytes",
  );
const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max);
const phone = optionalText(40).regex(/^[+()\d .-]*$/);
const base = { name: text(100), email, website: z.literal("").optional() };
export const publicSchemas = {
  contact: z.object({
    ...base,
    phone,
    kind: z.enum(inquiryKinds),
    subject: text(180),
    message: text(5000),
    consent: z.literal("on"),
  }),
  sponsorship: z.object({
    ...base,
    business: text(140),
    phone: phone.refine(Boolean),
    interest: z.enum(sponsorCategories),
    preferredEvent: optionalText(200),
    message: text(5000),
  }),
  newsletter: z.object({ ...base, consent: z.literal("on") }),
};
export type FormMode = keyof typeof publicSchemas;
