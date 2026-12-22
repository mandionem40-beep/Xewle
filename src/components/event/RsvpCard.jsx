import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Clock, LoaderCircle as Loader2, UserCheck, UserX } from "lucide-react";
import { submitRsvp } from "@/lib/server-fns";
import { isPastDate } from "@/lib/event-utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function RsvpCard({ slug, deadline, eventDate, confirmedGuests }) {
  const { t } = useInvitation();
  const [status, setStatus] = useState("present");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const mutation = useMutation({
    mutationFn: (payload) => submitRsvp({ data: payload }),
    onSuccess: (_result, payload) =>
      setDone({ status: payload.status, firstName: payload.first_name }),
    onError: () => setError(t("rsvp.error")),
  });

  const closed =
    Boolean(deadline && isPastDate(deadline)) || Boolean(eventDate && isPastDate(eventDate));

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    if (!firstName.trim()) {
      setError(t("rsvp.errorName"));
      return;
    }
    mutation.mutate({
      slug,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      status,
      guests: status === "present" ? guests : 0,
      message: message.trim(),
      phone: phone.trim(),
    });
  };

  return (
    <section className="plum-gradient grain px-5 py-20 sm:px-6">
      <div className="mx-auto max-w-lg">
        <div className="text-center">
          <p className="eyebrow text-gold">{t("rsvp.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl">{t("rsvp.title")}</h2>
          {confirmedGuests > 0 ? (
            <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-ivory/45">
              {confirmedGuests > 1
                ? t("rsvp.confirmedMany", { n: confirmedGuests })
                : t("rsvp.confirmedOne", { n: confirmedGuests })}
            </p>
          ) : null}
        </div>

        <div className="mt-9 rounded-3xl border border-gold/25 bg-white p-5 shadow-[0_40px_80px_-50px_rgba(0,0,0,0.6)] sm:p-8">
          {done ? (
            <div className="py-6 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-gold/20 text-plum">
                <Check className="size-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl text-plum">
                {t("rsvp.thanks", { name: done.firstName })}
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-plum/60">
                {done.status === "present"
                  ? t("rsvp.thanksPresent")
                  : done.status === "en_attente"
                    ? t("rsvp.thanksMaybe")
                    : t("rsvp.thanksAbsent")}
              </p>
              <button
                type="button"
                onClick={() => setDone(null)}
                className="mt-6 text-[12px] uppercase tracking-[0.18em] text-plum/50 underline-offset-4 hover:text-plum hover:underline"
              >
                {t("rsvp.edit")}
              </button>
            </div>
          ) : closed ? (
            <p className="py-8 text-center text-[13px] leading-relaxed text-plum/60">
              {t("rsvp.closed")}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus("present")}
                  className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-[12px] font-medium transition ${
                    status === "present"
                      ? "border-plum bg-plum text-ivory"
                      : "border-plum/15 bg-white text-plum/60 hover:border-plum/40"
                  }`}
                >
                  <UserCheck className="size-5" />
                  {t("rsvp.present")}
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("absent")}
                  className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-[12px] font-medium transition ${
                    status === "absent"
                      ? "border-plum bg-plum text-ivory"
                      : "border-plum/15 bg-white text-plum/60 hover:border-plum/40"
                  }`}
                >
                  <UserX className="size-5" />
                  {t("rsvp.absent")}
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("en_attente")}
                  className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center text-[12px] font-medium transition ${
                    status === "en_attente"
                      ? "border-plum bg-plum text-ivory"
                      : "border-plum/15 bg-white text-plum/60 hover:border-plum/40"
                  }`}
                >
                  <Clock className="size-5" />
                  {t("rsvp.maybe")}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-first" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                    {t("rsvp.first")}
                  </Label>
                  <Input
                    id="rsvp-first"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    placeholder={t("rsvp.placeholderFirst")}
                    maxLength={80}
                    className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-last" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                    {t("rsvp.last")}
                  </Label>
                  <Input
                    id="rsvp-last"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    placeholder={t("rsvp.placeholderLast")}
                    maxLength={80}
                    className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
                  />
                </div>
              </div>

              {status === "present" ? (
                <div className="space-y-1.5">
                  <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                    {t("rsvp.guests")}
                  </Label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setGuests((value) => Math.max(1, value - 1))}
                      className="size-9 rounded-full border border-plum/15 text-plum/70 transition hover:border-plum/40"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-display text-lg text-plum">{guests}</span>
                    <button
                      type="button"
                      onClick={() => setGuests((value) => Math.min(30, value + 1))}
                      className="size-9 rounded-full border border-plum/15 text-plum/70 transition hover:border-plum/40"
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="rsvp-phone" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                  {t("rsvp.phone")}
                </Label>
                <Input
                  id="rsvp-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+221 77 000 00 00"
                  maxLength={40}
                  className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
                />
                <p className="text-[10px] text-plum/35">{t("rsvp.phoneHint")}</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rsvp-message" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
                  {t("rsvp.message")}
                </Label>
                <Textarea
                  id="rsvp-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={3}
                  maxLength={600}
                  placeholder={t("rsvp.placeholderMessage")}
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
                  t("rsvp.submit")
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}