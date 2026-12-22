const STEPS = [
  {
    n: "01",
    title: "Créez votre page",
    text: "Ajoutez la photo, les noms, la date, le programme et le lieu de votre événement.",
  },
  {
    n: "02",
    title: "Partagez le lien",
    text: "Copiez votre lien unique et publiez-le sur vos statuts ou groupes WhatsApp.",
  },
  {
    n: "03",
    title: "Suivez les réponses",
    text: "Les confirmations et les cadeaux arrivent dans votre tableau de bord en direct.",
  },
];

export default function Steps() {
  return (
    <section id="etapes" className="border-t border-plum/10 bg-white/60">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-gold">Comment ça marche</p>
            <h2 className="mt-3 font-display text-3xl text-plum sm:text-4xl">Trois étapes, c'est prêt</h2>
          </div>
          <p className="max-w-xs text-[13px] leading-relaxed text-plum/55">
            Vous restez maître de votre page : modifiez-la à tout moment, le lien ne change pas.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.n} className="surface-card reveal relative rounded-3xl p-6 sm:p-7">
              <span className="font-display text-4xl italic text-gold">{step.n}</span>
              <h3 className="mt-4 font-display text-xl text-plum">{step.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-plum/60">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}