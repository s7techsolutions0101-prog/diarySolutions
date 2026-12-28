import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell, FormField } from "@/components/common/AuthShell";
import { ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { site } from "@/lib/site";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: `Choose a new password — ${site.name}` },
      { name: "description", content: `Choose a new password for your ${site.name} account.` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [linkError, setLinkError] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // An expired or reused link arrives with an error in the address instead of type=recovery.
  useEffect(() => {
    if (window.location.hash.includes("error")) setLinkError(true);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    toast.success("Your password has been changed.");
    await navigate({ to: "/profile" });
  }

  if (loading) return <LoadingSpinner className="py-32" />;

  if (!user || linkError) {
    return (
      <AuthShell title="This link has expired">
        <ErrorMessage>
          Password reset links work once and for a limited time. Please request a new one.
        </ErrorMessage>
        <Button asChild className="mt-6">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password" intro={`For ${user.email ?? "your account"}.`}>
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <FormField id="reset-password" label="New password">
          <Input id="reset-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 bg-card" />
        </FormField>
        <FormField id="reset-confirm" label="Confirm new password">
          <Input id="reset-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="h-11 bg-card" />
        </FormField>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Saving…" : "Save new password"}
        </Button>
      </form>
    </AuthShell>
  );
}
