import { MailCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { EmailField, newPasswordError, PASSWORD_MIN, PasswordField } from "@/components/auth/fields";
import { AuthError, AuthLink, GoogleChoice, SubmitButton } from "@/components/auth/parts";
import { authMessage } from "@/lib/auth-messages";
import { usePageVisit } from "@/lib/use-page-visit";
import { authUrl, safeReturnTo } from "@/lib/authReturnTo";
import { supabase } from "@/lib/supabase";

export function RegisterPage() {
  usePageVisit("inscription");
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const options = { emailRedirectTo: authUrl("/login", returnTo) };

  async function register(event) {
    event.preventDefault();
    const invalid = newPasswordError(password, confirm);
    setError(invalid);
    if (invalid) return;
    setBusy(true);
    const { data, error: failure } = await supabase().auth.signUp({ email: email.trim(), password, options });
    if (data?.session) {
      window.location.href = returnTo;
      return;
    }
    if (failure) setError(authMessage(failure, "Le compte n'a pas pu être créé. Réessayez."));
    else setSent(true);
    setBusy(false);
  }

  async function resend() {
    setError("");
    const { error: failure } = await supabase().auth.resend({ type: "signup", email: email.trim(), options });
    if (failure) setError(authMessage(failure, "L'e-mail n'a pas pu être renvoyé."));
    else toast("E-mail envoyé", { description: "Consultez votre boîte de réception." });
  }

  if (sent) {
    return (
      <AuthLayout icon={MailCheck} title="Consultez vos e-mails" subtitle="Plus qu'une étape">
        <AuthError>{error}</AuthError>
        <p className="text-sm leading-relaxed text-plum/80">
          Ouvrez le lien envoyé à <span className="break-words font-medium text-plum">{email}</span> pour confirmer votre
          compte. Pensez à regarder dans les courriers indésirables.
        </p>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Rien reçu ?{" "}
          <button type="button" onClick={resend} className="font-medium text-primary hover:underline">
            Renvoyer l'e-mail
          </button>
        </p>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Déjà un compte ?{" "}
          <AuthLink to="/login" returnTo={returnTo}>
            Se connecter
          </AuthLink>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={UserPlus} title="Créer mon compte" subtitle="Gratuit, et prêt en une minute">
      <GoogleChoice returnTo={returnTo} onError={setError} />
      <AuthError>{error}</AuthError>
      <form onSubmit={register} className="space-y-4">
        <EmailField id="register-email" value={email} onChange={setEmail} />
        <PasswordField
          id="register-password"
          label={`Mot de passe (${PASSWORD_MIN} caractères minimum)`}
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <PasswordField
          id="register-confirm"
          label="Confirmer le mot de passe"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
        />
        <SubmitButton busy={busy} busyLabel="Création…">
          Créer mon compte
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà un compte ?{" "}
        <AuthLink to="/login" returnTo={returnTo}>
          Se connecter
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
