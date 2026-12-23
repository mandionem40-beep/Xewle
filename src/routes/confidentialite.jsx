import { createFileRoute } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

const CONTACT = "mandionem40@gmail.com";

const SECTIONS = [
  {
    title: "Ce que nous enregistrons",
    items: [
      "Organisateurs : nom, adresse e-mail, contenu de leurs événements (textes, lieux, photos) et numéro donné pour recevoir un retrait.",
      "Invités et acheteurs : nom, téléphone s'il est donné, réponse à l'invitation, messages, billets et cadeaux.",
      "Agents d'entrée : nom, téléphone s'il est donné, et billets qu'ils ont contrôlés.",
      "Paiements : montant, date, référence et état du paiement. Vos codes et numéros de carte sont saisis chez le service de paiement, jamais sur Xéwlé.",
      "Visites : page vue, pays et région approximatifs, type d'appareil et application d'où vient la visite. Nous n'enregistrons pas votre adresse IP dans ces mesures.",
    ],
  },
  {
    title: "Connexion avec Google",
    text: "Si vous choisissez de vous connecter avec Google, nous recevons votre nom, votre adresse e-mail et votre photo de profil. Ils servent uniquement à créer et à ouvrir votre compte Xéwlé. Nous n'accédons ni à vos e-mails, ni à vos contacts, ni à vos fichiers Google, et ces informations ne servent à aucune publicité.",
  },
  {
    title: "À quoi servent ces informations",
    text: "Elles servent à afficher les événements, envoyer les e-mails de compte, émettre et contrôler les billets, suivre les paiements et les retraits, empêcher la fraude et comprendre l'usage du site. Nous ne vendons pas vos données.",
  },
  {
    title: "Qui peut les voir",
    items: [
      "L'organisateur d'un événement voit les réponses, billets, cadeaux et messages liés à cet événement.",
      "L'agent d'entrée voit les informations du billet qu'il contrôle.",
      "Les pages d'événement et les messages laissés dans leur livre d'or peuvent être vus par les personnes qui ont le lien.",
      "L'équipe Xéwlé y accède pour gérer le service et valider les retraits.",
      "Nos prestataires techniques les traitent pour faire fonctionner le site : Vercel (hébergement), Supabase (base de données et comptes), Google (envoi des e-mails, connexion et polices d'écriture), OpenStreetMap (recherche d'adresses), Unsplash (certaines photos) et le service de paiement affiché au moment de payer. Certains se trouvent hors du Sénégal.",
    ],
  },
  {
    title: "Sur votre appareil",
    text: "Votre navigateur garde de petites informations utiles au site : votre connexion, la langue choisie et l'affichage de certains messages. Nous n'utilisons pas de cookies publicitaires.",
  },
  {
    title: "Combien de temps",
    text: "Les informations sont gardées tant que le compte ou l'événement existe, ou jusqu'à une demande de suppression. Les traces de paiement peuvent être gardées plus longtemps lorsque la loi le demande.",
  },
];

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: "Confidentialité · Xéwlé" },
      {
        name: "description",
        content: "Les informations que Xéwlé enregistre, à quoi elles servent et comment les faire supprimer.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-6 sm:py-20">
        <h1 className="font-display text-4xl leading-tight text-plum sm:text-5xl">Confidentialité</h1>
        <p className="mt-4 text-[14px] leading-relaxed text-plum/70">
          Xéwlé est un service de PROVA SOLUTION, à Dakar. Cette page explique quelles informations
          nous enregistrons et pourquoi. Dernière mise à jour : 23 décembre 2026.
        </p>
        {SECTIONS.map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="font-display text-2xl text-plum">{section.title}</h2>
            {section.text && (
              <p className="mt-3 text-[14px] leading-relaxed text-plum/75">{section.text}</p>
            )}
            {section.items && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-relaxed text-plum/75">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <section className="mt-10">
          <h2 className="font-display text-2xl text-plum">Voir, corriger ou supprimer vos données</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-plum/75">
            Écrivez à{" "}
            <a href={`mailto:${CONTACT}`} className="break-all font-medium text-plum underline">
              {CONTACT}
            </a>{" "}
            depuis l'adresse de votre compte, ou en indiquant l'événement concerné. Vous pouvez aussi
            saisir la Commission de protection des données personnelles du Sénégal (CDP).
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
