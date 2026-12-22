import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { EmailField } from "@/components/auth/fields";
import { AuthError, AuthLink, SubmitButton } from "@/components/auth/parts";
import { authMessage } from "@/lib/auth-messages";
import { authUrl, safeReturnTo } from "@/lib/authReturnTo";
import { supabase } from "@/lib/supabase";

export function ForgotPasswordPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { error: failure } = await supabase().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: authUrl("/reset-password"),
    });
    setBusy(false);
    // Le serveur ne dit pas si le compte existe : une erreur ici est une vraie panne ou trop de demandes.
    if (failure) setError(authMessage(failure, "Le lien n'a pas pu être envoyé. Réessayez dans un moment."));
    else setSent(true);
  }

  return (
    <AuthLayout icon={Mail} title="Mot de passe oublié" subtitle="Recevez un lien pour en choisir un nouveau">
      <AuthError>{error}</AuthError>
      {sent ? (
        <p className="text-center text-sm text-foreground">
          Si un compte existe avec cet e-mail, le lien arrive dans quelques instants.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <EmailField id="forgot-email" value={email} onChange={setEmail} />
          <SubmitButton busy={busy} busyLabel="Envoi…">
            Envoyer le lien
          </SubmitButton>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <AuthLink to="/login" returnTo={returnTo}>
          <ArrowLeft className="mr-1 inline h-3 w-3" aria-hidden="true" />
          Retour à la connexion
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
