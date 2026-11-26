"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { inquiryKinds, sponsorCategories } from "@/lib/content";
import type { FormMode } from "@/lib/validations";
export function InquiryForm({
  mode,
  events = [],
}: {
  mode: FormMode;
  events?: string[];
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      const result = await fetch("/api/forms/" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await result.json();
      setMessage(data.message);
      if (result.ok) form.reset();
    } catch {
      setMessage("Your submission could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>
        Full Name
        <input name="name" autoComplete="name" required maxLength={100} />
      </label>
      {mode === "sponsorship" && (
        <label>
          Business Name
          <input
            name="business"
            autoComplete="organization"
            required
            maxLength={140}
          />
        </label>
      )}
      <label>
        Email Address
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
        />
      </label>
      {mode !== "newsletter" && (
        <label>
          Contact Number
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            required={mode === "sponsorship"}
            maxLength={40}
          />
        </label>
      )}
      {mode === "contact" && (
        <>
          <label>
            Inquiry Type
            <select name="kind">
              {inquiryKinds.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <input name="subject" required maxLength={180} />
          </label>
        </>
      )}
      {mode === "sponsorship" && (
        <>
          <label>
            Sponsorship Interest
            <select name="interest">
              {sponsorCategories.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            Preferred Event
            <input
              name="preferredEvent"
              list="preferred-events"
              maxLength={200}
            />
            <datalist id="preferred-events">
              {events.map((value) => (
                <option key={value} value={value} />
              ))}
            </datalist>
          </label>
        </>
      )}
      {mode !== "newsletter" && (
        <label>
          Message
          <textarea name="message" required maxLength={5000} />
        </label>
      )}
      {mode !== "sponsorship" && (
        <label className="check">
          <input name="consent" type="checkbox" required />
          <span>
            {mode === "newsletter"
              ? "I agree to receive StarShine email updates."
              : "I agree to the use of my details to respond to this inquiry."}{" "}
            <Link href="/privacy" className="text-link">
              Privacy Policy
            </Link>
          </span>
        </label>
      )}
      <div className="trap" aria-hidden="true">
        <label>
          Leave blank
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="button solid" type="submit" disabled={busy}>
        {busy
          ? "Sending…"
          : mode === "newsletter"
            ? "Subscribe"
            : mode === "contact"
              ? "Send Inquiry"
              : "Send Sponsorship Inquiry"}
      </button>
      <p className="form-status" role="status">
        {message}
      </p>
    </form>
  );
}
