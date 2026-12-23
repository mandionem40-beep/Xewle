import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { LoaderCircle as Loader2 } from "lucide-react";
import { requestWithdrawal } from "@/lib/finance-fns";
import { WITHDRAWAL_METHODS } from "@/lib/payment-providers";
import { formatAmount } from "@/lib/event-utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function WithdrawalDialog({ open, onOpenChange, available }) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("wave");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: (payload) => requestWithdrawal({ data: payload }),
    onSuccess: async () => {
      setAmount("");
      setPhone("");
      setError("");
      onOpenChange(false);
      toast.success("Demande de retrait envoyée");
      await router.invalidate();
    },
    onError: (issue) => setError(issue?.message || "La demande a échoué. Réessayez."),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const value = Number(amount);
    if (!value || value < 500) {
      setError("Indiquez un montant d'au moins 500 FCFA.");
      return;
    }
    if (value > available) {
      setError("Le montant dépasse votre solde disponible.");
      return;
    }
    if (phone.trim().length < 6) {
      setError("Indiquez le numéro à créditer.");
      return;
    }
    mutation.mutate({ amount: value, method, phone: phone.trim() });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-plum">Demander un retrait</DialogTitle>
          <DialogDescription className="text-[12px] text-plum/55">
            {formatAmount(available)} disponibles. Xéwlé vérifie la demande, puis envoie l'argent sur ce
            numéro. Il n'est jamais affiché sur vos pages.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="withdraw-amount" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
              Montant (FCFA)
            </Label>
            <Input
              id="withdraw-amount"
              type="number"
              min={500}
              max={available}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="25000"
              className="border-plum/15 bg-ivory/40 text-plum"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">Moyen de paiement</Label>
            <div className="grid grid-cols-2 gap-2">
              {WITHDRAWAL_METHODS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setMethod(item.value)}
                  className={`h-10 rounded-xl border text-[12px] font-medium transition ${
                    method === item.value
                      ? "border-plum bg-plum text-ivory"
                      : "border-plum/15 bg-white text-plum/60 hover:border-plum/40"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="withdraw-phone" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
              Numéro à créditer
            </Label>
            <Input
              id="withdraw-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+221 77 000 00 00"
              maxLength={40}
              className="border-plum/15 bg-ivory/40 text-plum"
            />
          </div>

          {error ? <p className="text-[12px] text-destructive">{error}</p> : null}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex h-11 w-full items-center justify-center rounded-full bg-plum text-[13px] font-medium text-ivory btn-plum disabled:opacity-60"
          >
            {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : "Envoyer la demande"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}