import { LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { EmailField, PasswordField } from "@/components/auth/fields";
import { AuthError, AuthLink, GoogleChoice, SubmitButton } from "@/components/auth/parts";
import { useAuth } from "@/lib/AuthContext";
import { authMessage } from "@/lib/auth-messages";
import { homeFor, safeReturnTo } from "@/lib/authReturnTo";
import { supabase } from "@/lib/supabase";

// Google et les liens reçus par e-mail reviennent ici, avec l'erreur éventuelle dans l'adresse.
const linkError = () => {
  const message = new URLSearchParams(window.location.hash.slice(1)).get("error_description");
  return message ? authMessage({ message }, "Ce lien ne fonctionne plus. Connectez-vous ou demandez-en un nouveau.") : "";
};

export function LoginPage() {
  const returnTo = safeReturnTo();
  const { isAuthenticated, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(linkError);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isAuthenticated) window.location.replace(homeFor(user, returnTo));
  }, [isAuthenticated, user, returnTo]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { data, error: failure } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (!failure) {
      const { data: profile } = await supabase().from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      window.location.href = homeFor(profile, returnTo);
      return;
    }
    setError(authMessage(failure, "E-mail ou mot de passe incorrect."));
    setBusy(false);
  }

  return (
    <AuthLayout icon={LogIn} title="Bienvenue" subtitle="Connectez-vous à votre espace">
      <GoogleChoice returnTo={returnTo} onError={setError} />
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <EmailField id="login-email" value={email} onChange={setEmail} />
        <PasswordField
          id="login-password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          aside={
            <AuthLink to="/forgot-password" returnTo={returnTo} className="text-xs text-primary hover:underline">
              Mot de passe oublié ?
            </AuthLink>
          }
        />
        <SubmitButton busy={busy} busyLabel="Connexion…">
          Se connecter
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          Créer un compte
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
