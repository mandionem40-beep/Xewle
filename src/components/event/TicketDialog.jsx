import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Check, LoaderCircle as Loader2, Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { purchaseTicket } from "@/lib/server-fns";
import { formatAmount, ticketQrUrl } from "@/lib/event-utils";

const METHODS = [
  { value: "wave", label: "Wave" },
  { value: "orange_money", label: "Orange Money" },
  { value: "especes", label: "Espèces à l'entrée" },
];

export default function TicketDialog({ event, initialTypeId, open, onOpenChange }) {
  const [typeId, setTypeId] = useState(initialTypeId ?? "");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState(event.mobile_methods?.[0] ?? "especes");
  const [promo, setPromo] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const types = event.ticket_types ?? [];
  const selected = types.find((type) => type.id === typeId) ?? types.find((type) => type.remaining > 0) ?? types[0];

  const basePrice = selected?.current_price ?? selected?.price ?? 0;
  const requestedCode = promo.trim().toUpperCase();
  const matchedPromo = requestedCode
    ? (event.promo_codes ?? []).find((item) => item.code.toUpperCase() === requestedCode)
    : null;
  const discount = matchedPromo ? Math.min(90, Math.max(0, Number(matchedPromo.percent) || 0)) : 0;
  const total = Math.max(0, Math.round(basePrice * (1 - discount / 100)));

  const mutation = useMutation({
    mutationFn: (payload) => purchaseTicket({ data: payload }),
    onSuccess: (data) => setResult(data),
    onError: (issue) =>
      setError(
        /épuisé/.test(issue?.message)
          ? "Ce type de ticket vient d'être épuisé."
          : /pas encore ouvert/.test(issue?.message)
            ? "Ce moyen de paiement n'est pas disponible. Choisissez-en un autre."
            : "La réservation n'a pas pu être enregistrée. Réessayez.",
      ),
  });

  const reset = () => {
    setResult(null);
    setError("");
    setFirstName("");
    setLastName("");
    setPhone("");
  };

  const submit = (formEvent) => {
    formEvent.preventDefault();
    setError("");
    if (!selected) {
      setError("Choisissez un type de ticket.");
      return;
    }
    if (!firstName.trim() || !lastName.trim()) {
      setError("Indiquez votre prénom et votre nom.");
      return;
    }
    mutation.mutate({
      slug: event.slug,
      ticket_type_id: selected.id,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone: phone.trim(),
      promo_code: matchedPromo ? matchedPromo.code : "",
      method,
    });
  };

  const waiting = result?.ticket.status === "en_attente";
  const payoutNumber = result?.number;
  const methods = METHODS.filter((item) => item.value === "especes" || event.mobile_methods?.includes(item.value));

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto border-plum/10 bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-plum">
            {waiting ? "Place réservée" : result ? "Votre billet est prêt" : "Prendre un ticket"}
          </DialogTitle>
          <DialogDescription className="text-[12px] leading-relaxed text-plum/55">
            {waiting
              ? "Il reste à régler : votre QR code apparaît dès que le paiement est vérifié."
              : result
              ? "Conservez-le précieusement : il sera scanné à l'entrée."
              : "Un ticket par achat, nominatif et vérifié à l'entrée."}
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="pb-2 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-gold/20 text-plum">
              <Check className="size-6" />
            </span>
            <p className="mt-4 font-display text-xl text-plum">{result.ticket.type_name}</p>
            <p className="mt-1 text-[12px] text-plum/55">
              {result.ticket.first_name} {result.ticket.last_name} · {formatAmount(result.ticket.price)}
            </p>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-plum/10 bg-ivory/60 p-3 text-left">
              {waiting ? null : (
                <img
                  src={ticketQrUrl(result.ticket.code, 240)}
                  alt={`QR ${result.ticket.code}`}
                  className="size-16 rounded-lg bg-white p-1"
                />
              )}
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.18em] text-plum/40">Code du billet</p>
                <p className="mt-0.5 break-words font-mono text-[11px] text-plum">
                  {result.ticket.code}
                </p>
                <p className="mt-1 text-[10px] text-plum/45">Réf. {result.ticket.reference}</p>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-plum/10 bg-ivory/40 p-3 text-left">
              {result.demo ? (
                <p className="text-[13px] leading-relaxed text-plum/75">
                  Ceci est une page d'exemple : n'envoyez pas d'argent.
                </p>
              ) : !waiting ? (
                <p className="text-[13px] leading-relaxed text-plum/75">Entrée gratuite : rien à régler.</p>
              ) : payoutNumber ? (
                <p className="text-[13px] leading-relaxed text-plum/75">
                  Envoyez {formatAmount(result.ticket.price)} à Xéwlé, au {payoutNumber}, via{" "}
                  {method === "wave" ? "Wave" : "Orange Money"} en indiquant la référence{" "}
                  <span className="font-medium text-plum">{result.ticket.reference}</span>. Votre place est
                  gardée 24 h.
                </p>
              ) : (
                <p className="text-[13px] leading-relaxed text-plum/75">
                  Payez en espèces à l'entrée : présentez le code ci-dessus.
                </p>
              )}
            </div>

            <Link
              to="/ticket/$code"
              params={{ code: result.ticket.code }}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-plum text-[13px] font-medium text-ivory btn-plum"
            >
              <Ticket className="size-4" />
              {waiting ? "Suivre mon billet" : "Voir et télécharger mon billet"}
            </Link>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mt-2 h-10 w-full rounded-full border border-plum/20 text-[12px] text-plum btn-glass"
            >
              Fermer
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 pt-1">
            <div>
              <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                Type de ticket
              </Label>
              <div className="mt-2 space-y-2">
                {types.map((type) => {
                  const soldOut = type.remaining <= 0;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      disabled={soldOut}
                      onClick={() => setTypeId(type.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        selected?.id === type.id
                          ? "border-plum bg-plum/5"
                          : "border-plum/15 hover:border-plum/35"
                      } ${soldOut ? "opacity-50" : ""}`}
                    >
                      <span className="min-w-0">
                        <span className="block text-[13px] text-plum">{type.name}</span>
                        <span className="block text-[10px] text-plum/45">
                          {soldOut
                            ? "Épuisé"
                            : `${type.remaining} place${type.remaining > 1 ? "s" : ""} restante${type.remaining > 1 ? "s" : ""}`}
                          {type.early_active && !soldOut ? " · early-bird" : ""}
                        </span>
                      </span>
                      <span className="shrink-0 font-display text-[15px] text-plum">
                        {formatAmount(type.current_price ?? type.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ticket-first" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                  Prénom
                </Label>
                <Input
                  id="ticket-first"
                  value={firstName}
                  onChange={(inputEvent) => setFirstName(inputEvent.target.value)}
                  placeholder="Awa"
                  maxLength={80}
                  className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ticket-last" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                  Nom
                </Label>
                <Input
                  id="ticket-last"
                  value={lastName}
                  onChange={(inputEvent) => setLastName(inputEvent.target.value)}
                  placeholder="Ndiaye"
                  maxLength={80}
                  className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ticket-phone" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                Téléphone WhatsApp (pour recevoir le billet)
              </Label>
              <Input
                id="ticket-phone"
                value={phone}
                onChange={(inputEvent) => setPhone(inputEvent.target.value)}
                placeholder="77 000 00 00"
                maxLength={40}
                className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
              />
            </div>

            <div>
              <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">Paiement</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {methods.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMethod(item.value)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] transition ${
                      method === item.value
                        ? "border-plum bg-plum text-ivory"
                        : "border-plum/15 text-plum/60 hover:border-plum/40"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="ticket-promo"
                className="text-[11px] uppercase tracking-[0.15em] text-plum/50"
              >
                Code promo (facultatif)
              </Label>
              <Input
                id="ticket-promo"
                value={promo}
                onChange={(inputEvent) => setPromo(inputEvent.target.value.toUpperCase())}
                placeholder="FAMILLE10"
                maxLength={30}
                className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
              />
              {requestedCode ? (
                <p
                  className={`text-[11px] ${matchedPromo ? "text-emerald-700" : "text-destructive"}`}
                >
                  {matchedPromo
                    ? `Code appliqué : − ${discount} %`
                    : "Ce code n'est pas valide pour cet événement."}
                </p>
              ) : null}
            </div>

            {selected ? (
              <div className="rounded-xl bg-gold/10 px-3 py-2.5 text-[11px] leading-relaxed text-plum/60">
                <p>
                  Total à régler :{" "}
                  <span className="font-medium text-plum">{formatAmount(total)}</span> · un seul
                  ticket par achat.
                </p>
                {selected.early_active ? (
                  <p className="mt-1 text-plum/50">
                    Tarif early-bird appliqué au lieu de {formatAmount(selected.price)}.
                  </p>
                ) : null}
                <p className="mt-1 text-plum/50">
                  Prix final : aucun frais n'est ajouté à l'acheteur.
                </p>
              </div>
            ) : null}

            {error ? <p className="text-[12px] text-destructive">{error}</p> : null}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-ivory btn-plum disabled:opacity-60"
            >
              {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : total > 0 ? "Réserver ma place" : "Obtenir mon billet"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}