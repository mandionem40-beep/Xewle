import { Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { GoogleButton, useGoogleEnabled } from "@/components/auth/GoogleButton";
import { useAuth } from "@/lib/AuthContext";

// Connexion ou inscription en un geste, dès l'accueil.
export default function QuickAccess() {
  const { isAuthenticated } = useAuth();
  const google = useGoogleEnabled();
  if (isAuthenticated) return null;

  return (
    <div className="glass mt-6 max-w-md rounded-[1.75rem] p-4">
      <p className="text-center text-[12px] text-plum/70">Votre compte gratuit, en quelques secondes</p>
      {google ? <GoogleButton returnTo="/dashboard" onError={(message) => toast.error(message)} className="mt-3 w-full" /> : null}
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <Link to="/register" className="btn-glass inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-plum/15 text-[13px] font-medium text-plum">
          <Mail className="size-4 text-gold" /> Créer un compte
        </Link>
        <Link to="/login" className="btn-glass inline-flex h-11 items-center justify-center rounded-full border border-plum/15 text-[13px] font-medium text-plum">
          Se connecter
        </Link>
      </div>
    </div>
  );
}
