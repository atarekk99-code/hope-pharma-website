"use client";

import { useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-brand focus:ring-2 focus:ring-brand/15";

const labelClass = "text-sm font-semibold text-ink";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="mt-6 rounded-xl bg-brand-soft p-6 text-center">
        <p className="font-display text-lg font-bold text-brand-dark">
          Thank you.
        </p>
        <p className="mt-1.5 text-sm text-slatey">
          Your message has been received. A member of our team will be in touch
          shortly.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-sm font-semibold text-brand hover:text-brand-dark"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      className="mt-6 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="name">
            Full name
          </label>
          <input id="name" name="name" required className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="company">
            Company
          </label>
          <input id="company" name="company" className={inputClass} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">
            Phone
          </label>
          <input id="phone" name="phone" className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="interest">
          I&apos;m interested in
        </label>
        <select id="interest" name="interest" className={inputClass}>
          <option>Regulatory compliance &amp; registration</option>
          <option>Integrated logistics coordination</option>
          <option>3PL contracts for EDE licensing</option>
          <option>Shipping, clearance &amp; approvals</option>
          <option>General enquiry</option>
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="message">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          className={inputClass}
          placeholder="Tell us about your product, quantities or timelines…"
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
      >
        Send message
      </button>
      <p className="text-center text-xs text-slatey">
        By submitting you agree to be contacted about your enquiry.
      </p>
    </form>
  );
}
