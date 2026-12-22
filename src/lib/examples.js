// Pages d'exemple pré-remplies, ouvertes depuis l'accueil pour se projeter.
export const EXAMPLES = [
  {
    slug: "awa-et-kofi",
    label: "Mariage",
    kind: "Faire-part",
    title: "Awa & Kofi",
    text: "Faire-part élégant, RSVP et cagnotte pour la lune de miel.",
    image:
      "https://images.unsplash.com/photo-1695281536457-01f9a07c575b?auto=format&fit=crop&w=720&q=75",
  },
  {
    slug: "exemple-bapteme",
    label: "Baptême",
    kind: "Faire-part",
    title: "Baptême d'Ibrahima",
    text: "Une page douce avec programme de la journée et livre d'or.",
    image:
      "https://images.unsplash.com/photo-1597698110516-023a0489ac0c?auto=format&fit=crop&w=720&q=75",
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

// Les pages d'exemple affichent un retour vers l'accueil.
export const isExampleSlug = (slug) =>
  EXAMPLES.some((item) => item.slug === String(slug || ""));