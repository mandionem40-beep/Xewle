import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import PayButton from "@/components/ui/PayButton";
import { Switch } from "@/components/ui/switch";
import { savePaymentProvider } from "@/lib/admin-fns";
import { testGateway } from "@/lib/checkout-fns";

const EMPTY = { master_key: "", secret_key: "", api_token: "" };

export default function ProviderCard({ provider, config }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(config?.enabled ?? false);
  const [mode, setMode] = useState(config?.mode ?? "test");
  const [keys, setKeys] = useState(EMPTY);

  const mutation = useMutation({
    mutationFn: () => savePaymentProvider({ data: { provider: provider.id, enabled, mode, ...keys } }),
    onSuccess: () => {
      toast.success(`${provider.label} enregistré.`);
      setKeys(EMPTY);
      return router.invalidate();
    },
    onError: (issue) => toast.error(issue?.message || "L'enregistrement a échoué. Réessayez."),
  });

  const edited =
    enabled !== (config?.enabled ?? false) || mode !== (config?.mode ?? "test") || Object.values(keys).some(Boolean);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate();
      }}
      autoComplete="off"
      className="rounded-3xl border border-ivory/10 bg-ivory/[0.04] p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl text-ivory">{provider.label}</h3>
          <p className="mt-1 text-[12px] leading-relaxed text-ivory/70">{provider.text}</p>
        </div>
        <Switch checked={enabled} onCheckedChange={setEnabled} aria-label={`Activer ${provider.label}`} />
      </div>

      <div className="mt-4 grid gap-3">
        {provider.fields.map(({ name, label }) => (
          <label key={name} className="block">
            <span className="text-[12px] text-ivory/75">{label}</span>
            <Input
              type="password"
              autoComplete="new-password"
              value={keys[name]}
              onChange={(event) => setKeys((current) => ({ ...current, [name]: event.target.value }))}
              placeholder={config?.keys[name] || "À coller ici"}
              className="mt-1.5 h-11 border-ivory/15 bg-ivory/5 text-ivory placeholder:text-ivory/40 focus-visible:ring-gold"
            />
          </label>
        ))}
        <p className="text-[12px] leading-relaxed text-ivory/60">
          Où les trouver : {provider.keysHint}. Une clé laissée vide garde la valeur déjà enregistrée.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-1 rounded-full border border-ivory/10 bg-ivory/5 p-1">
        {[
          ["test", "Test"],
          ["live", "Production"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
            className={`h-9 rounded-full text-[13px] transition ${
              mode === value ? "bg-gold text-plum" : "text-ivory/70 hover:text-ivory"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-ivory/60">
        {mode === "live"
          ? "Les acheteurs paient réellement sur toutes les pages."
          : "Seul vous pouvez payer, avec le bouton de contrôle. Les pages n'encaissent pas encore en ligne."}
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="submit"
          disabled={mutation.isPending || !edited}
          className="btn-gold h-11 rounded-full bg-gold px-5 text-[13px] font-medium text-plum disabled:opacity-50"
        >
          {mutation.isPending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {config?.enabled ? (
          <PayButton
            action={() => testGateway()}
            disabled={edited}
            variant="border border-ivory/25 bg-ivory/10 text-ivory"
          >
            Payer 500 FCFA pour vérifier
          </PayButton>
        ) : null}
      </div>
    </form>
  );
}
