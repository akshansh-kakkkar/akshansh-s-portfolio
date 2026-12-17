"use client";
import { useState } from "react";
export default function Contact({ topics }: { topics: string[] }) {
  const [msg, set] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        set("Sending…");
        try {
          const r = await fetch("/api/contact", {
            method: "POST",
            body: JSON.stringify(Object.fromEntries(new FormData(f))),
          });
          if (r.ok) {
            set("Thanks for writing! Your message has arrived.");
            f.reset();
          } else
            set(
              r.status === 429
                ? "Too many attempts. Try again in ten minutes."
                : "Couldn’t submit. Check your details and try again later.",
            );
        } catch {
          set("Connection error. Please retry.");
        }
      }}
    >
      <label>
        What’s your name?
        <input name="name" autoComplete="name" maxLength={120} required />
      </label>
      <label>
        What’s your email?
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <label>
        What would you like to talk about?
        <select required name="type" defaultValue="">
          <option value="" disabled>
            Pick a topic
          </option>
          {topics.map((t, i) => (
            <option key={i}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        How can I help you?
        <textarea name="message" required rows={4} maxLength={4000} />
      </label>
      <input hidden name="website" autoComplete="off" />
      <button className="pill" disabled={msg === "Sending…"}>
        Send message ↗
      </button>
      <output>{msg}</output>
    </form>
  );
}
