import { Resend } from "resend";
export async function mail(
  to: string | undefined,
  subject: string,
  text: string,
  replyTo?: string,
) {
  if (!to || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
    return false;
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      replyTo,
    });
    if (error) {
      console.error("Email delivery refused", error.name);
      return false;
    }
    return true;
  } catch {
    console.error("Email delivery failed");
    return false;
  }
}
