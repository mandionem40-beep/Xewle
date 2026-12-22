import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, LoaderCircle as Loader2 } from "lucide-react";
import { savePaymentProvider } from "@/lib/admin-fns";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const fieldClass =
  "border-ivory/15 bg-ivory/5 text-ivory placeholder:text-ivory/25 focus-visible:ring-gold";

export default function ProviderCard({ provider, config }) {
  const router = useRouter();
  const [form, setForm] = useState({
    enabled: config?.enabled ?? false,
    mode: config?.mode ?? "test",
    public_key: config?.public_key ?? "",
    secret_key: "",
    merchant_id: config?.merchant_id ?? "",
    api_url: config?.api_url ?? "",
  });
  const [saved, setSaved] = useState(false);

  const mutation = useMutation({
    mutationFn: () => savePaymentProvider({ data: { provider: provider.id, ...form } }),
    onSuccess: async () => {
      setSaved(true);
      setForm((current) => ({ ...current, secret_key: "" }));
      await router.invalidate();
    },
  });

  const set = (patch) => {
    setSaved(false);
    setForm((current) => ({ ...current, ...patch }));
  };

  return (
    <div className="rounded-3xl border border-ivory/10 bg-ivory/[0.04] p-5 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl text-ivory">{provider.label}</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-ivory/45">{provider.text}</p>
        </div>
        <Switch
          checked={form.enabled}
          onCheckedChange={(value) => set({ enabled: value })}
          aria-label={`Activer ${provider.label}`}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase tracking-[0.16em] text-ivory/40">Clé publique</Label>
          <Input
            value={form.public_key}
            onChange={(event) => set({ public_key: event.target.value })}
            placeholder="pk_live_…"
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase tracking-[0.16em] text-ivory/40">Clé secrète</Label>
          <Input
            type="password"
            value={form.secret_key}
            onChange={(event) => set({ secret_key: event.target.value })}
            placeholder={config?.secret_key_masked || "sk_live_…"}
            className={fieldClass}
          />
          <p className="text-[10px] text-ivory/30">
            {config?.secret_key_masked
              ? `Enregistrée : ${config.secret_key_masked} · laisser vide pour conserver`
              : "Aucune clé enregistrée"}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase tracking-[0.16em] text-ivory/40">
            Identifiant marchand
          </Label>
          <Input
            value={form.merchant_id}
            onChange={(event) => set({ merchant_id: event.target.value })}
            placeholder="Marchand / point de vente"
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase tracking-[0.16em] text-ivory/40">URL d'API</Label>
          <Input
            value={form.api_url}
            onChange={(event) => set({ api_url: event.target.value })}
            placeholder="https://api…"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full border border-ivory/10 bg-ivory/5 p-1">
          {["test", "live"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => set({ mode })}
              className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.12em] transition ${
                form.mode === mode ? "bg-gold text-plum" : "text-ivory/50 hover:text-ivory"
              }`}
            >
              {mode === "test" ? "Test" : "Production"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="btn-gold bg-gold inline-flex h-9 items-center gap-2 rounded-full px-4 text-[12px] font-medium text-plum disabled:opacity-50"
        >
          {mutation.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : saved ? (
            <Check className="size-3.5" />
          ) : null}
          {saved ? "Enregistré" : "Enregistrer"}
        </button>
      </div>

      {mutation.isError ? (
        <p className="mt-2 text-[11px] text-rose-300">L'enregistrement a échoué. Réessayez.</p>
      ) : null}
    </div>
  );
}