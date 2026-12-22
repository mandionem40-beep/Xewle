import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, HandHeart, LoaderCircle as Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitPledge } from "@/lib/server-fns";

const amountOf = (value, unit) => `${value}${unit ? ` ${unit}` : ""}`;

function PledgeForm({ slug, need, remaining, onDone }) {
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: (payload) => submitPledge({ data: payload }),
    onSuccess: () => onDone(need.id, Number(quantity)),
    onError: () => setError("L'envoi a échoué. Actualisez la page puis réessayez."),
  });

  const submit = (event) => {
    event.preventDefault();
    const value = Math.round(Number(quantity));
    if (!value || value < 1 || value > remaining) {
      setError(`Indiquez une quantité entre 1 et ${remaining}.`);
      return;
    }
    if (!name.trim() || phone.replace(/\D/g, "").length < 7) {
      setError("Indiquez votre nom et votre numéro, pour que l'organisateur vous contacte.");
      return;
    }
    setError("");
    mutation.mutate({ slug, need_id: need.id, quantity: value, name: name.trim(), phone: phone.trim() });
  };

  const field = "h-11 border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/35";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pledge-quantity">Quantité{need.unit ? ` (${need.unit})` : ""}</Label>
        <Input
          id="pledge-quantity"
          type="number"
          inputMode="numeric"
          min={1}
          max={remaining}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          className={field}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="pledge-name">Votre nom</Label>
        <Input id="pledge-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} autoComplete="name" className={field} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="pledge-phone">Téléphone (WhatsApp)</Label>
        <Input id="pledge-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={40} autoComplete="tel" placeholder="77 000 00 00" className={field} />
        <p className="text-[12px] text-plum/60">Visible seulement par l'organisateur.</p>
      </div>
      {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="btn-plum flex h-12 w-full items-center justify-center rounded-full text-[14px] font-medium text-ivory disabled:opacity-60"
      >
        {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : "Je m'engage"}
      </button>
    </form>
  );
}

export default function NeedsSection({ slug, needs, closed }) {
  const [chosen, setChosen] = useState(null);
  const [done, setDone] = useState(false);
  const [added, setAdded] = useState({});
  if (!needs?.length) return null;

  const pledgedFor = (need) => need.pledged + (added[need.id] ?? 0);

  return (
    <section id="besoins" className="scroll-mt-4 bg-background px-5 pb-16 sm:px-6">
      <div className="mx-auto max-w-lg">
        <div className="text-center">
          <p className="eyebrow text-gold">Dons en nature</p>
          <h2 className="mt-3 font-display text-3xl text-plum">Ce dont nous avons besoin</h2>
        </div>

        <ul className="mt-7 space-y-3">
          {needs.map((need) => {
            const pledged = pledgedFor(need);
            const remaining = Math.max(0, need.quantity - pledged);
            return (
              <li key={need.id} className="surface-card rounded-3xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg text-plum">{need.label}</p>
                    <p className="text-[12px] text-plum/65">
                      {remaining ? `Il manque ${amountOf(remaining, need.unit)}` : "Tout est couvert, merci !"}
                    </p>
                  </div>
                  {remaining && !closed ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDone(false);
                        setChosen(need);
                      }}
                      className="btn-plum inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium text-ivory"
                    >
                      <HandHeart className="size-4 text-gold-soft" /> J'apporte
                    </button>
                  ) : null}
                  {remaining ? null : <Check className="size-6 shrink-0 text-gold" />}
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-plum/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-soft to-gold transition-all duration-700"
                    style={{ width: `${Math.min(100, Math.round((pledged / need.quantity) * 100))}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-plum/55">
                  {pledged} promis sur {amountOf(need.quantity, need.unit)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <Dialog open={Boolean(chosen)} onOpenChange={(open) => !open && setChosen(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-plum/10 bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-plum">
              {done ? "Merci pour votre soutien" : chosen?.label}
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-relaxed text-plum/65">
              {done
                ? "Votre promesse est enregistrée. L'organisateur vous contactera pour la remise."
                : "Dites ce que vous pouvez apporter."}
            </DialogDescription>
          </DialogHeader>
          {chosen && !done ? (
            <PledgeForm
              slug={slug}
              need={chosen}
              remaining={Math.max(1, chosen.quantity - pledgedFor(chosen))}
              onDone={(id, quantity) => {
                setAdded((current) => ({ ...current, [id]: (current[id] ?? 0) + quantity }));
                setDone(true);
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
