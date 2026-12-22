import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { LoaderCircle as Loader2, Quote, Send } from "lucide-react";
import { submitMessage } from "@/lib/server-fns";
import { formatShortDate } from "@/lib/event-utils";
import { useInvitation } from "@/components/event/InvitationLangProvider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function Guestbook({ slug, messages }) {
  const { t } = useInvitation();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [extra, setExtra] = useState([]);

  const mutation = useMutation({
    mutationFn: (payload) => submitMessage({ data: payload }),
    onSuccess: (_result, payload) => {
      setExtra((current) => [
        {
          id: `local-${Date.now()}`,
          name: payload.name,
          message: payload.message,
          created_date: new Date().toISOString(),
        },
        ...current,
      ]);
      setName("");
      setText("");
    },
    onError: () => setError(t("book.error")),
  });

  const submit = (event) => {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError(t("book.errorName"));
      return;
    }
    if (!text.trim()) {
      setError(t("book.errorMessage"));
      return;
    }
    mutation.mutate({ slug, name: name.trim(), message: text.trim() });
  };

  const entries = [...extra, ...(messages ?? [])];

  return (
    <section id="livre-dor" className="border-t border-plum/10 bg-white/60 px-5 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="eyebrow text-gold">{t("book.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-plum">{t("book.title")}</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-plum/55">
            {t("book.text")}
          </p>
        </div>

        <form
          onSubmit={submit}
          className="mt-8 surface-card rounded-3xl p-5 shadow-[0_24px_50px_-40px_rgba(91,26,58,0.6)] sm:p-6"
        >
          <div className="space-y-1.5">
            <Label htmlFor="book-name" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
              {t("book.name")}
            </Label>
            <Input
              id="book-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("book.namePlaceholder")}
              maxLength={120}
              className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
            />
          </div>
          <div className="mt-4 space-y-1.5">
            <Label htmlFor="book-message" className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
              {t("book.message")}
            </Label>
            <Textarea
              id="book-message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              maxLength={600}
              placeholder={t("book.messagePlaceholder")}
              className="resize-none border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
            />
          </div>

          {error ? <p className="mt-3 text-[12px] text-destructive">{error}</p> : null}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-plum text-[13px] font-medium text-ivory btn-plum disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                <Send className="mr-2 size-3.5" />
                {t("book.submit")}
              </>
            )}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-[11px] uppercase tracking-[0.18em] text-plum/40">
            {entries.length === 1
              ? t("book.count", { n: entries.length })
              : t("book.countPlural", { n: entries.length })}
          </p>
        </div>

        {entries.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="rounded-2xl border border-plum/10 bg-white/90 p-5"
              >
                <Quote className="size-4 text-gold/70" />
                <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-plum/75">
                  {entry.message}
                </p>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-plum/5 pt-2.5">
                  <p className="truncate font-display text-[13px] text-plum">{entry.name}</p>
                  <p className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-plum/35">
                    {formatShortDate(entry.created_date?.slice(0, 10))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-center text-[12px] text-plum/45">{t("book.empty")}</p>
        )}
      </div>
    </section>
  );
}