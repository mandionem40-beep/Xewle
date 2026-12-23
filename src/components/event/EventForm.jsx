import { useState } from "react";
import { LoaderCircle as Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import EventCoverUploader from "@/components/event/EventCoverUploader";
import EventGalleryUploader from "@/components/event/EventGalleryUploader";
import EventLocationField from "@/components/event/EventLocationField";
import EventPalettePicker from "@/components/event/EventPalettePicker";
import EventProgramEditor from "@/components/event/EventProgramEditor";
import NeedsEditor from "@/components/event/NeedsEditor";
import PlanPicker from "@/components/event/PlanPicker";
import PromoCodeEditor from "@/components/event/PromoCodeEditor";
import SponsorEditor from "@/components/event/SponsorEditor";
import TicketTypeEditor from "@/components/event/TicketTypeEditor";
import { EVENT_KINDS, eventTypeLabel, typesForKind } from "@/lib/event-utils";
import { defaultThemeForType, themesFor } from "@/lib/themes";

const DEFAULT_PROGRAM = [
  { time: "16:00", title: "Accueil des invités", details: "" },
  { time: "17:00", title: "Cérémonie", details: "" },
  { time: "19:00", title: "Dîner", details: "" },
  { time: "21:00", title: "Soirée", details: "" },
];

const toForm = (event) => {
  if (!event) {
    return {
      kind: "faire_part",
      event_type: "mariage",
      theme: "elegant",
      plan: "decouverte",
      palette: null,
      title: "",
      names: "",
      tagline: "",
      story: "",
      cover_image: "",
      event_date: "",
      venue_name: "",
      venue_address: "",
      map_link: "",
      latitude: null,
      longitude: null,
      program: DEFAULT_PROGRAM,
      gallery: [],
      sponsors: [],
      dress_code: "",
      accommodation: "",
      parking: "",
      gift_notes: "",
      fund_goal: "",
      fund_goal_label: "",
      wave_number: "",
      orange_number: "",
      rsvp_deadline: "",
      gifts_enabled: true,
      fund_enabled: true,
      countdown_enabled: true,
      ticket_types: [],
      promo_codes: [],
      staff_emails: "",
      organizer_name: "",
      needs: [],
      published: true,
    };
  }
  return {
    kind: event.kind || "faire_part",
    event_type: event.event_type || "mariage",
    theme: event.theme || "elegant",
    plan: event.plan || "decouverte",
    palette: event.palette || null,
    title: event.title || "",
    names: event.names || "",
    tagline: event.tagline || "",
    story: event.story || "",
    cover_image: event.cover_image || "",
    event_date: event.event_date || "",
    venue_name: event.venue_name || "",
    venue_address: event.venue_address || "",
    map_link: event.map_link || "",
    latitude: typeof event.latitude === "number" ? event.latitude : null,
    longitude: typeof event.longitude === "number" ? event.longitude : null,
    program: Array.isArray(event.program) ? event.program : [],
    gallery: Array.isArray(event.gallery) ? event.gallery : [],
    sponsors: Array.isArray(event.sponsors) ? event.sponsors : [],
    dress_code: event.dress_code || "",
    accommodation: event.accommodation || "",
    parking: event.parking || "",
    gift_notes: event.gift_notes || "",
    fund_goal: event.fund_goal ? String(event.fund_goal) : "",
    fund_goal_label: event.fund_goal_label || "",
    wave_number: event.wave_number || "",
    orange_number: event.orange_number || "",
    rsvp_deadline: event.rsvp_deadline || "",
    gifts_enabled: event.gifts_enabled !== false,
    fund_enabled: event.fund_enabled !== false,
    countdown_enabled: event.countdown_enabled !== false,
    ticket_types: Array.isArray(event.ticket_types) ? event.ticket_types : [],
    promo_codes: Array.isArray(event.promo_codes) ? event.promo_codes : [],
    organizer_name: event.organizer_name || "",
    needs: Array.isArray(event.needs) ? event.needs : [],
    staff_emails: (event.staff_emails ?? []).join(", "),
    published: event.published !== false,
  };
};

function Section({ title, hint, children }) {
  return (
    <section className="surface-card rounded-3xl p-5 sm:p-6">
      <h2 className="font-display text-lg text-plum">{title}</h2>
      {hint ? <p className="mt-1 text-[12px] text-plum/45">{hint}</p> : null}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] uppercase tracking-[0.15em] text-plum/50">{label}</Label>
      {children}
    </div>
  );
}

const inputClass = "border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30";

const BABY_THEMES = [
  { value: "fille", label: "Une fille", colors: "linear-gradient(135deg, #fbd3e0, #d9749b)" },
  { value: "garcon", label: "Un garçon", colors: "linear-gradient(135deg, #cfe8fb, #4a9ad6)" },
  { value: "doux", label: "Surprise", colors: "linear-gradient(135deg, #f1e3c4, #8fb09a)" },
];

export default function EventForm({ initial, onSubmit, submitting, submitLabel }) {
  const [form, setForm] = useState(() => toForm(initial));
  const [error, setError] = useState("");

  const set = (patch) => setForm((current) => ({ ...current, ...patch }));

  const isTicketing = form.kind === "billetterie";
  const isSupport = form.kind === "soutien";
  const pick = (invitation, ticketing, support) => (isSupport ? support : isTicketing ? ticketing : invitation);
  const availableTypes = typesForKind(form.kind);
  const availableThemes = themesFor(form.kind);

  const setKind = (kind) => {
    const types = typesForKind(kind);
    const nextType = types[0]?.value ?? "autre";
    set({
      kind,
      event_type: nextType,
      theme: defaultThemeForType(nextType),
      // Le programme type d'un mariage n'a pas de sens pour les autres pages.
      ...(form.program === DEFAULT_PROGRAM && kind !== "faire_part" ? { program: [] } : {}),
    });
  };

  const setEventType = (value) => set({ event_type: value, theme: defaultThemeForType(value) });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.names.trim()) {
      setError(
        pick(
          "Indiquez les noms qui apparaîtront sur le faire-part.",
          "Indiquez le nom de l'événement.",
          "Indiquez le nom de votre action.",
        ),
      );
      return;
    }
    if (!form.event_date) {
      setError("Choisissez la date et l'heure de l'événement.");
      return;
    }
    if (isSupport && !form.organizer_name.trim()) {
      setError("Indiquez qui organise : les donateurs veulent savoir à qui ils donnent.");
      return;
    }
    if (isTicketing) {
      const invalid = form.ticket_types.some(
        (type) => !type.name.trim() || Number(type.quantity) < 1,
      );
      if (!form.ticket_types.length || invalid) {
        setError("Ajoutez au moins un ticket avec un nom et une quantité.");
        return;
      }
    }
    const staff = form.staff_emails.split(/[\s,;]+/).filter(Boolean);
    const wrongEmail = staff.find((email) => !/^[^@]+@[^@]+\.[^@]+$/.test(email));
    if (isTicketing && wrongEmail) {
      setError(`L'e-mail « ${wrongEmail} » de l'équipe n'est pas valide.`);
      return;
    }
    setError("");
    onSubmit({
      ...form,
      staff_emails: isTicketing ? staff : [],
      organizer_name: form.organizer_name.trim(),
      sponsors: form.sponsors
        .filter((sponsor) => String(sponsor.name || "").trim())
        .map((sponsor) => ({
          name: sponsor.name.trim(),
          url: (sponsor.url || "").trim(),
          logo: sponsor.logo || "",
        })),
      needs: isSupport
        ? form.needs
            .filter((need) => need.label.trim())
            .map((need) => ({
              id: need.id,
              label: need.label.trim(),
              quantity: Math.max(1, Math.round(Number(need.quantity)) || 1),
              unit: (need.unit || "").trim(),
            }))
        : [],
      names: form.names.trim(),
      title:
        form.title.trim() ||
        (isTicketing || isSupport
          ? form.names.trim()
          : `${eventTypeLabel(form.event_type)} de ${form.names.trim()}`.slice(0, 140)),
      tagline: form.tagline.trim(),
      story: form.story.trim(),
      venue_name: form.venue_name.trim(),
      venue_address: form.venue_address.trim(),
      map_link: form.map_link.trim(),
      dress_code: form.dress_code.trim(),
      accommodation: form.accommodation.trim(),
      parking: form.parking.trim(),
      gift_notes: form.gift_notes.trim(),
      fund_goal_label: form.fund_goal_label.trim(),
      wave_number: form.wave_number.trim(),
      orange_number: form.orange_number.trim(),
      fund_goal: isTicketing ? 0 : Number(form.fund_goal) || 0,
      program: form.program.filter((item) => item.title.trim()),
      palette: form.palette || null,
      plan: form.plan || "decouverte",
      ticket_types: isTicketing
        ? form.ticket_types.map((type) => ({
            id: type.id,
            name: type.name.trim(),
            price: Number(type.price) || 0,
            quantity: Number(type.quantity) || 0,
            description: (type.description || "").trim(),
            early_price: Number(type.early_price) || 0,
            early_until: type.early_until || "",
          }))
        : [],
      promo_codes: isTicketing
        ? form.promo_codes
            .filter((item) => String(item.code || "").trim().length >= 2)
            .map((item) => ({
              code: String(item.code).trim().toUpperCase(),
              percent: Math.min(90, Math.max(0, Number(item.percent) || 0)),
              active: item.active !== false,
            }))
        : [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Section title="Quel type d'événement ?" hint="Les textes et les couleurs s'adaptent à votre choix.">
        <div className="grid gap-3 sm:grid-cols-3">
          {EVENT_KINDS.map((kind) => (
            <button
              key={kind.value}
              type="button"
              onClick={() => setKind(kind.value)}
              className={`rounded-2xl border p-4 text-left transition ${
                form.kind === kind.value
                  ? "border-plum bg-plum/5 ring-1 ring-plum/20"
                  : "border-plum/15 hover:border-plum/35"
              }`}
            >
              <p className="font-display text-lg text-plum">{kind.label}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-gold">{kind.hint}</p>
              <p className="mt-2 text-[11px] leading-relaxed text-plum/55">{kind.description}</p>
            </button>
          ))}
        </div>
      </Section>

      <Section title="L'essentiel">
        <Field label="Type d'événement">
          <div className="flex flex-wrap gap-2">
            {availableTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setEventType(type.value)}
                className={`rounded-full border px-3.5 py-1.5 text-[12px] transition ${
                  form.event_type === type.value
                    ? "border-plum bg-plum text-ivory"
                    : "border-plum/15 text-plum/60 hover:border-plum/40"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </Field>

        {form.event_type === "bapteme" ? (
          <Field label="Votre bébé">
            <div className="grid grid-cols-3 gap-2">
              {BABY_THEMES.map(({ value, label, colors }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={form.theme === value}
                  onClick={() => set({ theme: value, palette: null })}
                  className={`rounded-2xl border p-3 text-center text-[13px] font-medium text-plum transition active:scale-95 ${
                    form.theme === value ? "border-plum ring-2 ring-plum/20" : "border-plum/15 hover:border-plum/35"
                  }`}
                >
                  <span className="mx-auto mb-2 block size-9 rounded-full border border-white shadow-md" style={{ backgroundImage: colors }} />
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-plum/60">Toute la page prend la couleur choisie.</p>
          </Field>
        ) : null}

        <Field label={pick("Noms du faire-part", "Nom de l'événement", "Nom de l'action")}>
          <Input
            value={form.names}
            onChange={(event) => set({ names: event.target.value })}
            placeholder={pick("Awa & Kofi", "Nuit Afro Beats — Édition 2", "500 ndogous pour la Médina")}
            maxLength={140}
            className={inputClass}
          />
        </Field>

        {isSupport ? (
          <Field label="Organisé par">
            <Input
              value={form.organizer_name}
              onChange={(event) => set({ organizer_name: event.target.value })}
              placeholder="Nom de l'association, du dahira ou de l'école"
              maxLength={120}
              className={inputClass}
            />
          </Field>
        ) : null}

        <Field label={isTicketing || isSupport ? "Accroche (facultatif)" : "Phrase d'accueil (facultatif)"}>
          <Input
            value={form.tagline}
            onChange={(event) => set({ tagline: event.target.value })}
            placeholder={
              pick(
                "Nous avons la joie de vous convier à notre union",
                "Le rendez-vous des artistes de la banlieue",
                "Aidez-nous à offrir la coupure du jeûne aux passants",
              )
            }
            maxLength={200}
            className={inputClass}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date et heure">
            <Input
              type="datetime-local"
              value={form.event_date}
              onChange={(event) => set({ event_date: event.target.value })}
              className={inputClass}
            />
          </Field>
          {isTicketing ? null : (
            <Field label="Date limite de réponse">
              <Input
                type="date"
                value={form.rsvp_deadline}
                onChange={(event) => set({ rsvp_deadline: event.target.value })}
                className={inputClass}
              />
            </Field>
          )}
        </div>
      </Section>

      <Section title="Thème de la page" hint="Les couleurs de votre page publique.">
        <div className="grid gap-3 sm:grid-cols-3">
          {availableThemes.map((theme) => (
            <button
              key={theme.value}
              type="button"
              onClick={() => set({ theme: theme.value })}
              className={`rounded-2xl border p-3 text-left transition ${
                form.theme === theme.value
                  ? "border-plum ring-1 ring-plum/20"
                  : "border-plum/15 hover:border-plum/35"
              }`}
            >
              <div className="flex gap-1.5">
                {theme.swatches.map((color) => (
                  <span
                    key={color}
                    className="size-4 rounded-full border border-black/5"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <p className="mt-2 text-[12px] font-medium text-plum">{theme.label}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-plum/45">
                {theme.description}
              </p>
            </button>
          ))}
        </div>

        <EventPalettePicker
          palette={form.palette}
          onChange={(palette) => set({ palette })}
          eventType={form.event_type}
          coverImage={form.cover_image}
        />
      </Section>

      <Section title="Photo de couverture" hint="La première image que verront vos visiteurs.">
        <EventCoverUploader value={form.cover_image} onChange={(url) => set({ cover_image: url })} />
      </Section>

      <Section title={pick("Votre histoire", "Présentation", "Pourquoi cette action ?")}>
        <Field label="Description">
          <Textarea
            value={form.story}
            onChange={(event) => set({ story: event.target.value })}
            rows={6}
            maxLength={6000}
            placeholder={
              pick(
                "Racontez votre rencontre, votre parcours, ce que ce jour représente pour vous…",
                "Programme, artistes invités, ambiance, ce qui rend cette soirée unique…",
                "Qui aidez-vous, combien de personnes, et à quoi servira chaque don…",
              )
            }
            className={`resize-none ${inputClass}`}
          />
        </Field>
        {isSupport ? null : (
        <Field label={isTicketing ? "À savoir (facultatif)" : "Tenue (facultatif)"}>
          <Input
            value={form.dress_code}
            onChange={(event) => set({ dress_code: event.target.value })}
            placeholder={
              isTicketing ? "Entrée dès 18 ans · ouverture des portes à 20h" : "Tenue de cérémonie, couleurs prune et or"
            }
            maxLength={160}
            className={inputClass}
          />
        </Field>
        )}
      </Section>

      <Section title="Le lieu" hint="Vos visiteurs verront la carte et pourront lancer l'itinéraire.">
        <EventLocationField form={form} onChange={set} />
      </Section>

      <Section title="Infos pratiques" hint="Tout ce qui aide le public à venir sereinement.">
        {isSupport ? null : (
        <Field label={isTicketing ? "Comment venir" : "Hébergement"}>
          <Textarea
            value={form.accommodation}
            onChange={(event) => set({ accommodation: event.target.value })}
            rows={3}
            maxLength={800}
            placeholder={
              isTicketing
                ? "Navettes depuis le centre-ville, dernière entrée à 23h…"
                : "Hôtels à proximité, familles qui accueillent, navettes…"
            }
            className={`resize-none ${inputClass}`}
          />
        </Field>
        )}
        <Field label="Parking">
          <Input
            value={form.parking}
            onChange={(event) => set({ parking: event.target.value })}
            placeholder="Parking gratuit sur place, entrée par la rue…"
            maxLength={400}
            className={inputClass}
          />
        </Field>
        {isTicketing || isSupport ? null : (
          <Field label="Cadeaux souhaités">
            <Textarea
              value={form.gift_notes}
              onChange={(event) => set({ gift_notes: event.target.value })}
              rows={3}
              maxLength={600}
              placeholder="Votre présence suffit ! Si vous souhaitez un cadeau : vaisselle, linge de maison…"
              className={`resize-none ${inputClass}`}
            />
          </Field>
        )}
      </Section>

      <Section title={pick("Programme de la journée", "Déroulé de la soirée", "Déroulé de l'action (facultatif)")}>
        <EventProgramEditor items={form.program} onChange={(program) => set({ program })} />
      </Section>

      <Section title="Galerie de photos">
        <EventGalleryUploader images={form.gallery} onChange={(gallery) => set({ gallery })} />
      </Section>

      <Section
        title="Partenaires & sponsors"
        hint="Ils apparaissent en bas de votre page, sous forme de vignettes élégantes."
      >
        <SponsorEditor sponsors={form.sponsors} onChange={(sponsors) => set({ sponsors })} />
      </Section>

      {isSupport ? (
        <Section title="Besoins en nature" hint="Chacun choisit ce qu'il apporte. Touchez une idée pour l'ajouter.">
          <NeedsEditor items={form.needs} eventType={form.event_type} onChange={(needs) => set({ needs })} />
        </Section>
      ) : null}

      {isTicketing ? (
        <Section title="Billetterie" hint="Vos tickets en vente sur la page publique.">
          <TicketTypeEditor
            items={form.ticket_types}
            onChange={(ticket_types) => set({ ticket_types })}
          />

          <PromoCodeEditor
            items={form.promo_codes}
            onChange={(promo_codes) => set({ promo_codes })}
          />

          <div className="grid gap-4 border-t border-plum/10 pt-4 sm:grid-cols-2">
            <Field label="Numéro Wave (paiement)">
              <Input
                value={form.wave_number}
                onChange={(event) => set({ wave_number: event.target.value })}
                placeholder="77 000 00 00"
                maxLength={40}
                className={inputClass}
              />
            </Field>
            <Field label="Numéro Orange Money (paiement)">
              <Input
                value={form.orange_number}
                onChange={(event) => set({ orange_number: event.target.value })}
                placeholder="77 000 00 00"
                maxLength={40}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Équipe à l'entrée (facultatif)">
            <Input
              value={form.staff_emails}
              onChange={(event) => set({ staff_emails: event.target.value })}
              placeholder="awa@exemple.com, moussa@exemple.com"
              inputMode="email"
              autoCapitalize="none"
              className={inputClass}
            />
            <p className="text-[12px] text-plum/60">
              Ces personnes pourront scanner les billets avec leur propre compte Xéwlé.
            </p>
          </Field>

          <p className="rounded-xl bg-gold/10 px-3 py-2.5 text-[11px] leading-relaxed text-plum/60">
            Le prix affiché est le prix payé par l'acheteur : la commission Xéwlé est retenue sur
            vos recettes. Chaque acheteur reçoit un ticket nominatif avec un QR code unique, vérifié
            une seule fois à l'entrée.
          </p>
        </Section>
      ) : (
        <Section title={isSupport ? "Dons en argent" : "Cadeaux et cagnotte"} hint={isSupport ? "L'objectif et la progression s'affichent sur la page." : "Activez seulement ce que vous voulez montrer."}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] text-plum">{isSupport ? "Afficher un objectif" : "Activer la cagnotte"}</p>
              <p className="text-[11px] text-plum/45">
                Affiche l'objectif et la barre de progression sur la page.
              </p>
            </div>
            <Switch
              checked={form.fund_enabled}
              onCheckedChange={(value) => set({ fund_enabled: value })}
            />
          </div>

          {form.fund_enabled ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={isSupport ? "Objectif (FCFA)" : "Objectif de la cagnotte (FCFA)"}>
                <Input
                  type="number"
                  min={0}
                  step={5000}
                  value={form.fund_goal}
                  onChange={(event) => set({ fund_goal: event.target.value })}
                  placeholder="500000"
                  className={inputClass}
                />
              </Field>
              <Field label={isSupport ? "À quoi sert l'argent" : "Nom de la cagnotte"}>
                <Input
                  value={form.fund_goal_label}
                  onChange={(event) => set({ fund_goal_label: event.target.value })}
                  placeholder={isSupport ? "500 repas" : "Lune de miel"}
                  maxLength={120}
                  className={inputClass}
                />
              </Field>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 border-t border-plum/10 pt-4">
            <div>
              <p className="text-[13px] text-plum">{isSupport ? "Accepter les dons en argent" : "Activer les cadeaux en argent"}</p>
              <p className="text-[11px] text-plum/45">
                {isSupport ? "Affiche le bouton « Faire un don » sur la page." : "Affiche le bouton « Envoyer un cadeau » sur le faire-part."}
              </p>
            </div>
            <Switch
              checked={form.gifts_enabled}
              onCheckedChange={(value) => set({ gifts_enabled: value })}
            />
          </div>

          {form.gifts_enabled ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Numéro Wave">
                <Input
                  value={form.wave_number}
                  onChange={(event) => set({ wave_number: event.target.value })}
                  placeholder="77 000 00 00"
                  maxLength={40}
                  className={inputClass}
                />
              </Field>
              <Field label="Numéro Orange Money">
                <Input
                  value={form.orange_number}
                  onChange={(event) => set({ orange_number: event.target.value })}
                  placeholder="77 000 00 00"
                  maxLength={40}
                  className={inputClass}
                />
              </Field>
            </div>
          ) : null}

          <p className="rounded-xl bg-gold/10 px-3 py-2.5 text-[11px] leading-relaxed text-plum/60">
            {isSupport
              ? "Les dons arrivent directement sur ces numéros. Confirmez chaque don reçu dans votre tableau de bord : la collecte avance alors sur la page."
              : "Vos invités envoient le montant directement sur ces numéros. Marquez ensuite le cadeau comme reçu dans votre tableau de bord."}
          </p>
        </Section>
      )}

      <Section
        title="Formule & commission"
        hint="La commission est déduite de vos recettes, jamais ajoutée à l'acheteur."
      >
        <PlanPicker value={form.plan} onChange={(plan) => set({ plan })} />
      </Section>

      <Section title="Réglages">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[13px] text-plum">Publier la page</p>
            <p className="text-[11px] text-plum/45">
              Désactivé, le lien n'est plus accessible à vos visiteurs.
            </p>
          </div>
          <Switch checked={form.published} onCheckedChange={(value) => set({ published: value })} />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-plum/10 pt-4">
          <div>
            <p className="text-[13px] text-plum">Afficher le compte à rebours</p>
            <p className="text-[11px] text-plum/45">
              Les jours, heures et minutes restants en haut de la page.
            </p>
          </div>
          <Switch
            checked={form.countdown_enabled}
            onCheckedChange={(value) => set({ countdown_enabled: value })}
          />
        </div>
      </Section>

      {error ? <p className="text-[12px] text-destructive">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-ivory btn-plum disabled:opacity-60"
      >
        {submitting ? <Loader2 className="size-4 animate-spin" /> : submitLabel}
      </button>
    </form>
  );
}