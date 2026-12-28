import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { publicClient } from "./catalog.server";
import { contactSchema, newsletterSchema } from "./contact";

export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { error } = await publicClient().from("contact_messages").insert({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      message: data.message,
    });
    if (error) {
      console.error("contact message insert failed", error.message);
      return { ok: false as const };
    }
    // A filled trap field means a bot: stored for review, not emailed.
    if (data.website) return { ok: true as const };
    await notifyOwner(
      {
        subject: "New message from the S7 Dairy contact form",
        text: `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\nSubject: ${data.subject}\n\n${data.message}`,
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
    );
    return { ok: true as const };
  });

export const subscribeToNewsletter = createServerFn({ method: "POST" })
  .inputValidator((data) => newsletterSchema.parse(data))
  .handler(async ({ data }) => {
    const { error } = await publicClient()
      .from("newsletter_subscribers")
      .insert({ email: data.email });
    // 23505: this address is already on the list, which is fine for the visitor.
    if (error && error.code !== "23505") {
      console.error("newsletter insert failed", error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
