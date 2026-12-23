import { useMutation } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { goToPayment } from "@/lib/go-to-payment";

// Demande une page de paiement au serveur, puis y emmène la personne.
export default function PayButton({ action, className = "", variant = "btn-plum bg-plum text-ivory", disabled, children }) {
  const mutation = useMutation({
    mutationFn: action,
    onSuccess: ({ url }) => goToPayment(url),
    onError: (issue) => toast.error(issue?.message || "Le paiement n'a pas pu s'ouvrir. Réessayez."),
  });
  const busy = mutation.isPending || mutation.isSuccess;

  return (
    <button
      type="button"
      onClick={() => mutation.mutate()}
      disabled={busy || disabled}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium disabled:opacity-60 ${variant} ${className}`}
    >
      {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
