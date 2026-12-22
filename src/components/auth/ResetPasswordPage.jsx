import { Link } from "@tanstack/react-router";
import { AlertTriangle, Lock } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { newPasswordError, PASSWORD_MIN, PasswordField } from "@/components/auth/fields";
import { AuthError, SubmitButton } from "@/components/auth/parts";
import { useAuth } from "@/lib/AuthContext";
import { authMessage } from "@/lib/auth-messages";
import { supabase } from "@/lib/supabase";

// Le lien reçu par e-mail ouvre une session, avec laquelle on choisit le nouveau mot de passe.
export function ResetPasswordPage() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const invalid = newPasswordError(password, confirm);
    setError(invalid);
    if (invalid) return;
    setBusy(true);
    const { error: failure } = await supabase().auth.updateUser({ password });
    if (!failure) {
      window.location.href = "/dashboard";
      return;
    }
    setError(authMessage(failure, "Le mot de passe n'a pas pu être changé. Demandez un nouveau lien."));
    setBusy(false);
  }

  if (!isLoadingAuth && !isAuthenticated) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="Lien invalide"
        subtitle="Ce lien est incomplet ou n'est plus valable"
        footer={
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            Demander un nouveau lien
          </Link>
        }
      >
        <p className="text-center text-sm text-foreground">
          Demandez un nouvel e-mail pour choisir votre mot de passe.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Lock} title="Nouveau mot de passe" subtitle={`${PASSWORD_MIN} caractères minimum`}>
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <PasswordField
          id="reset-password"
          label="Nouveau mot de passe"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <PasswordField
          id="reset-confirm"
          label="Confirmer le mot de passe"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
        />
        <SubmitButton busy={busy || isLoadingAuth} busyLabel={busy ? "Enregistrement…" : "Vérification…"}>
          Enregistrer
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
