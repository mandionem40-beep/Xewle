import { lazy, Suspense, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { toast } from "sonner";
import { LoaderCircle as Loader2, MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { searchPlaces } from "@/lib/server-fns";

const LocationPicker = lazy(() => import("@/components/map/LocationPicker"));

export default function EventLocationField({ form, onChange }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const search = async () => {
    if (query.trim().length < 3) return;
    setSearching(true);
    try {
      const response = await searchPlaces({ data: { query: query.trim() } });
      setResults(response.results);
      if (!response.results.length) toast("Aucun lieu trouvé. Essayez avec le quartier et la ville.");
    } catch {
      toast.error("La recherche a échoué. Placez le repère directement sur la carte.");
    } finally {
      setSearching(false);
    }
  };

  const pick = (place) => {
    onChange({
      latitude: place.lat,
      longitude: place.lon,
      venue_address: form.venue_address || place.label,
    });
    setResults([]);
    setQuery("");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">Nom du lieu</Label>
          <Input
            value={form.venue_name}
            onChange={(event) => onChange({ venue_name: event.target.value })}
            placeholder="Salle des fêtes, Église…"
            className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">Adresse</Label>
          <Input
            value={form.venue_address}
            onChange={(event) => onChange({ venue_address: event.target.value })}
            placeholder="Cocody, Abidjan"
            className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
          Lien Google Maps (facultatif)
        </Label>
        <Input
          value={form.map_link || ""}
          onChange={(event) => onChange({ map_link: event.target.value })}
          placeholder="https://maps.app.goo.gl/…"
          className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
        />
        <p className="text-[11px] text-plum/40">
          Collez le lien de votre lieu : le bouton « Itinéraire » de la page invité l'ouvrira
          directement.
        </p>
      </div>

      <div>
        <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">
          Position sur la carte
        </Label>
        <div className="mt-1.5 flex gap-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                search();
              }
            }}
            placeholder="Rechercher une adresse…"
            className="border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30"
          />
          <button
            type="button"
            onClick={search}
            aria-label="Rechercher"
            disabled={searching}
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-plum text-ivory btn-plum disabled:opacity-60"
          >
            {searching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          </button>
        </div>

        {results.length ? (
          <ul className="mt-2 overflow-hidden rounded-xl border border-plum/10 bg-white">
            {results.map((place) => (
              <li key={`${place.lat}-${place.lon}`}>
                <button
                  type="button"
                  onClick={() => pick(place)}
                  className="flex w-full items-start gap-2 px-3 py-2.5 text-left text-[12px] text-plum/70 transition hover:bg-ivory/60"
                >
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-gold" />
                  <span className="line-clamp-2">{place.label}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="h-56 overflow-hidden rounded-2xl border border-plum/10">
        <ClientOnly
          fallback={
            <div className="grid h-full place-items-center bg-plum/5 text-[11px] text-plum/40">
              Chargement de la carte…
            </div>
          }
        >
          <Suspense
            fallback={
              <div className="grid h-full place-items-center bg-plum/5 text-[11px] text-plum/40">
                Chargement de la carte…
              </div>
            }
          >
            <LocationPicker
              lat={form.latitude}
              lng={form.longitude}
              onChange={(lat, lng) => onChange({ latitude: lat, longitude: lng })}
            />
          </Suspense>
        </ClientOnly>
      </div>
      <p className="text-[11px] text-plum/40">
        Touchez la carte pour placer le repère exact du lieu.
      </p>
    </div>
  );
}