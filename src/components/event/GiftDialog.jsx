import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Gift, LoaderCircle as Loader2, Smartphone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitGift } from "@/lib/server-fns";
import { formatAmount } from "@/lib/event-utils";
import { useInvitation } from "@/components/event/InvitationLangProvider";

const PRESETS = [5000, 10000, 25000, 50000, 100000];
const SUPPORT_PRESETS = [1000, 2500, 5000, 10000, 25000];

export default function GiftDialog({ event }) {
  const { t } = useInvitation();
  const isSupport = event.kind === "soutien";
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [amount, setAmount] = useState(isSupport ? 5000 : 10000);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState(event.mobile_methods?.[0] ?? "especes");
  const [reference, setReference] = useState("");
  const [payoutNumber, setPayoutNumber] = useState("");
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");

  const methods = [
    { value: "wave", label: t("gift.wave") },
    { value: "orange_money", label: t("gift.orange") },
    { value: "especes", label: t("gift.cash") },
  ].filter((item) => item.value === "especes" || event.mobile_methods?.includes(item.value));

  const methodLabel = methods.find((item) => item.value === method)?.label ?? "";
  const isMobileMoney = method === "wave" || method === "orange_money";

  const mutation = useMutation({
    mutationFn: (payload) => submitGift({ data: payload }),
    onSuccess: (result) => {
      setReference(result?.reference ?? "");
      setPayoutNumber(result?.number ?? "");
      setDemo(result?.demo === true);
      setDone(true);
    },
    onError: () => setError(t("gift.error")),
  });

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    setError("");
    if (!name.trim() && !isSupport) {
      setError(t("gift.errorName"));
      return;
    }
    if (!amount || amount < 500) {
      setError(t("gift.min"));
      return;
    }
    mutation.mutate({
      slug: event.slug,
      sender_name: name.trim() || "Anonyme",
      amount: Number(amount),
      method,
      message: message.trim(),
    });
  };

  const reset = () => {
    setDone(false);
    setError("");
    setName("");
    setMessage("");
    setReference("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex h-12 items-center justify-center rounded-full bg-plum px-7 text-sm font-medium text-ivory btn-plum"
        >
          <Gift className="mr-2 size-4" />
          {t("gift.button")}
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto border-plum/10 bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-plum">
            {done ? t("gift.thanksTitle") : t("gift.dialogTitle")}
          </DialogTitle>
          <DialogDescription className="text-[12px] leading-relaxed text-plum/55">
            {done ? t("gift.thanksText") : t("gift.dialogText")}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="pb-2 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-gold/20 text-plum">
              <Check className="size-6" />
            </span>
            <p className="mt-4 font-display text-2xl text-plum">{formatAmount(amount)}</p>

            <div className="mt-4 rounded-2xl border border-plum/10 bg-ivory/60 p-4 text-left">
              {demo ? (
                <p className="text-[13px] leading-relaxed text-plum/75">{t("gift.demo")}</p>
              ) : isMobileMoney ? (
                <p className="text-[13px] leading-relaxed text-plum/75">
                  {t("gift.instructions", {
                    amount: formatAmount(amount),
                    number: payoutNumber,
                    method: methodLabel,
                  })}
                </p>
              ) : (
                <p className="text-[12px] leading-relaxed text-plum/70">{t("gift.cashNote")}</p>
              )}

              {reference ? (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-plum/45">
                  <Smartphone className="size-3 text-gold" />
                  {t("gift.reference", { ref: reference })}
                </p>
              ) : null}
            </div>

            {isMobileMoney && !demo ? <p className="mt-3 text-[12px] leading-relaxed text-plum/60">{t("gift.pending")}</p> : null}

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 h-11 w-full rounded-full border border-plum/20 text-[13px] text-plum btn-glass"
            >
              {t("gift.close")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div>
              <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                {t("gift.amount")}
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(isSupport ? SUPPORT_PRESETS : PRESETS).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] transition ${
                      amount === preset
                        ? "border-plum bg-plum text-ivory"
                        : "border-plum/15 text-plum/60 hover:border-plum/40"
                    }`}
                  >
                    {new Intl.NumberFormat("fr-FR").format(preset)}
                  </button>
                ))}
              </div>
              <Input
                type="number"
                min={500}
                step={500}
                value={amount}
                onChange={(inputEvent) => setAmount(Number(inputEvent.target.value))}
                className="mt-3 border-plum/15 bg-ivory/40 text-plum"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gift-name" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                {t("gift.name")}
              </Label>
              <Input
                id="gift-name"
                value={name}
                onChange={(inputEvent) => setName(inputEvent.target.value)}
                placeholder={t("gift.namePlaceholder")}
                maxLength={120}
                className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
              />
            </div>

            <div>
              <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                {t("gift.method")}
              </Label>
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
              <Label htmlFor="gift-message" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                {t("gift.message")}
              </Label>
              <Textarea
                id="gift-message"
                value={message}
                onChange={(inputEvent) => setMessage(inputEvent.target.value)}
                rows={2}
                maxLength={600}
                placeholder={t("gift.messagePlaceholder")}
                className="resize-none border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
              />
            </div>

            {error ? <p className="text-[12px] text-destructive">{error}</p> : null}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-ivory btn-plum disabled:opacity-60"
            >
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                t("gift.submit")
              )}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}