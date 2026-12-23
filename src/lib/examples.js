// Pages d'exemple pré-remplies, ouvertes depuis l'accueil pour se projeter.
export const EXAMPLES = [
  {
    slug: "awa-et-kofi",
    label: "Mariage",
    kind: "Faire-part",
    title: "Awa & Kofi",
    text: "Faire-part élégant, RSVP et cagnotte pour la lune de miel.",
    image:
      "https://images.unsplash.com/photo-1551963474-cc9e699de3b4?auto=format&fit=crop&crop=faces&w=720&h=560&q=75",
  },
  {
    slug: "exemple-bapteme",
    label: "Baptême garçon",
    kind: "Faire-part",
    title: "Baptême d'Ibrahima",
    text: "Une page toute bleue, avec le programme et le livre d'or.",
    image:
      "https://images.unsplash.com/photo-1611846060604-fa80519f0050?auto=format&fit=crop&w=720&h=560&q=75",
  },
  {
    slug: "exemple-bapteme-fille",
    label: "Baptême fille",
    kind: "Faire-part",
    title: "Baptême d'Aïcha",
    text: "La même douceur, en rose poudré, pour accueillir une petite fille.",
    image:
      "https://images.unsplash.com/photo-1673710632162-4607362419f6?auto=format&fit=crop&crop=top&w=720&h=560&q=75",
  },
  {
    slug: "exemple-ndogou",
    label: "Ramadan",
    kind: "Appel à soutien",
    title: "500 ndogous pour le quartier",
    text: "Objectif de collecte, dattes, eau, pain et bénévoles à réunir.",
    image: "https://images.unsplash.com/photo-1694286068611-d0c24cbc2cd5?auto=format&fit=crop&w=720&q=75",
  },
  {
    slug: "nuit-afro-beats",
    label: "Concert",
    kind: "Billetterie",
    title: "Nuit Afro Beats",
    text: "Billetterie complète : deux tarifs, QR code et contrôle d'entrée.",
    image:
      "https://images.unsplash.com/photo-1778847871641-88da4f4082aa?auto=format&fit=crop&w=720&q=75",
  },
  {
    slug: "exemple-match",
    label: "Match",
    kind: "Billetterie",
    title: "Finale du tournoi de quartier",
    text: "Tickets tribune et VIP pour un match de proximité.",
    image:
      "https://images.unsplash.com/photo-1722978687695-212eecfa4cbe?auto=format&fit=crop&w=720&q=75",
  },
  {
    slug: "exemple-kermesse",
    label: "Kermesse d'école",
    kind: "Billetterie",
    title: "Kermesse des Palmiers",
    text: "Tarifs enfant et adulte, quotas par catégorie.",
    image:
      "https://images.unsplash.com/photo-1521493959102-bdd6677fdd81?auto=format&fit=crop&w=720&q=75",
  },
  {
    slug: "exemple-soiree",
    label: "Soirée d'association",
    kind: "Billetterie",
    title: "Soirée des anciens",
    text: "Une soirée de gala avec dîner, animation et billets nominatifs.",
    image:
      "https://images.unsplash.com/photo-1660528682201-6bc3b7173654?auto=format&fit=crop&w=720&q=75",
  },
];

const heroPhoto = (id, crop = "") => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop${crop}&w=700&h=670&q=75`;

// Aperçus qui se relaient en haut de l'accueil.
export const HERO_SLIDES = [
  {
    slug: "awa-et-kofi",
    theme: "elegant",
    names: "Awa & Kofi",
    eyebrow: "Vous êtes invités",
    dateLabel: "Dimanche 14 février 2027",
    date: "2027-02-14T16:00",
    place: "Abidjan, Côte d'Ivoire",
    note: "Réponses en direct",
    alt: "Deux mariés posent dans un jardin",
    image: heroPhoto("1551963474-cc9e699de3b4", "&crop=faces"),
  },
  {
    slug: "exemple-bapteme-fille",
    theme: "fille",
    names: "Baptême d'Aïcha",
    eyebrow: "Une petite fille est née",
    dateLabel: "Samedi 13 février 2027",
    date: "2027-02-13T09:00",
    place: "Dakar, Sénégal",
    note: "Livre d'or",
    alt: "Bébé dans une couverture rose",
    image: heroPhoto("1673710632162-4607362419f6", "&crop=top"),
  },
  {
    slug: "exemple-bapteme",
    theme: "garcon",
    names: "Baptême d'Ibrahima",
    eyebrow: "Un petit garçon est né",
    dateLabel: "Samedi 6 février 2027",
    date: "2027-02-06T09:00",
    place: "Médina, Dakar",
    note: "Programme du jour",
    alt: "Bébé endormi sous une couverture bleue",
    image: heroPhoto("1611846060604-fa80519f0050"),
  },
  {
    slug: "nuit-afro-beats",
    theme: "concert",
    names: "Nuit Afro Beats",
    eyebrow: "Billets en vente",
    dateLabel: "Samedi 20 mars 2027",
    date: "2027-03-20T20:00",
    place: "Médina, Dakar",
    note: "Billet avec QR code",
    alt: "Concert de nuit",
    image: heroPhoto("1778847871641-88da4f4082aa"),
  },
  {
    slug: "exemple-ndogou",
    theme: "ramadan",
    names: "500 ndogous",
    eyebrow: "Appel à soutien",
    dateLabel: "Samedi 20 février 2027",
    date: "2027-02-20T18:30",
    place: "Dakar, Sénégal",
    note: "Dons et bénévoles",
    alt: "Repas partagé pendant le Ramadan",
    image: heroPhoto("1694286068611-d0c24cbc2cd5"),
  },
];

// Les pages d'exemple affichent un retour vers l'accueil.
export const isExampleSlug = (slug) =>
  EXAMPLES.some((item) => item.slug === String(slug || ""));