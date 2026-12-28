import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { AuthShell, FormField } from "@/components/common/AuthShell";
import { ErrorMessage } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { site } from "@/lib/site";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: `Reset your password — ${site.name}` },
      { name: "description", content: `Request a link to reset your ${site.name} password.` },
      { property: "og:title", content: `Reset your password — ${site.name}` },
      { property: "og:description", content: `Request a link to reset your ${site.name} password.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setError("Please enter a valid email address.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(value, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (resetError) {
      setError("We couldn't send the email just now. Please try again in a few minutes.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <AuthShell title="Check your email">
        <div role="status" className="rounded-2xl bg-accent p-6 text-accent-foreground">
          <MailCheck className="size-8 text-primary" aria-hidden="true" />
          <p className="mt-3 font-medium">
            If an account exists for {email.trim()}, a reset link is on its way.
          </p>
        </div>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/login">Back to sign in</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" intro="Enter your email and we'll send you a link to choose a new one.">
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <FormField id="forgot-email" label="Email">
          <Input id="forgot-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 bg-card" />
        </FormField>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
