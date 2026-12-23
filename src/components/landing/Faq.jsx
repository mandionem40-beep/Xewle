import { Plus } from "lucide-react";

const QUESTIONS = [
  {
    q: "Combien coûte Xéwlé ?",
    a: "Créer une page est gratuit. Xéwlé prélève seulement une commission sur ce que vous encaissez, déduite chez l'organisateur. Le détail est sur la page Tarifs.",
  },
  {
    q: "L'acheteur paie-t-il des frais en plus ?",
    a: "Non. Il paie exactement le prix du ticket affiché, rien de plus.",
  },
  {
    q: "Mes invités doivent-ils créer un compte ?",
    a: "Non. Ils ouvrent le lien reçu sur WhatsApp, donnent leur nom et confirment leur présence. Aucune application à installer.",
  },
  {
    q: "Comment sont reçus les cadeaux et les paiements ?",
    a: "L'acheteur paie en ligne par Wave, Orange Money ou carte, sur une page sécurisée. Votre numéro n'est jamais affiché. Chaque paiement reçu s'ajoute à votre solde, puis vous demandez votre retrait depuis votre espace.",
  },
  {
    q: "Comment contrôler les billets à l'entrée ?",
    a: "Créez un agent par entrée et envoyez-lui son lien. Il scanne avec son téléphone, sans compte : vert, il laisse passer ; rouge, il refuse. Vous voyez combien de personnes chacun a fait entrer ou refusées.",
  },
  {
    q: "Puis-je modifier ma page après l'avoir partagée ?",
    a: "Oui, à tout moment. Le lien reste le même : vos invités voient toujours la dernière version.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="paper scroll-mt-20">
      <div className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <div className="reveal text-center">
          <p className="eyebrow text-gold">Questions fréquentes</p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-plum sm:text-4xl">Tout est simple, même les réponses</h2>
        </div>
        <div className="mt-9 space-y-3">
          {QUESTIONS.map(({ q, a }, index) => (
            <details key={q} name="faq" open={index === 0} className="faq-item surface-card reveal group rounded-3xl">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-medium text-plum [&::-webkit-details-marker]:hidden">
                {q}
                <span className="btn-glass grid size-9 shrink-0 place-items-center rounded-full border border-plum/10 transition duration-300 group-open:rotate-45 group-open:text-gold">
                  <Plus className="size-4" />
                </span>
              </summary>
              <p className="px-5 pb-5 pr-14 text-[14px] leading-relaxed text-plum/75">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
