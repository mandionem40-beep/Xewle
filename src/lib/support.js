// Idées de besoins selon l'action, pour remplir la liste en un geste.
const COMMON = ["Eau", "Chaises", "Bâches", "Sonorisation", "Transport"];
const BY_TYPE = {
  ndogou: ["Dattes", "Eau", "Pain", "Lait", "Café", "Sucre", "Gobelets"],
  conference: ["Chaises", "Bâches", "Sonorisation", "Eau", "Repas", "Transport"],
  journee_culturelle: ["Costumes", "Sonorisation", "Chaises", "Eau", "Goûters", "Lots à gagner"],
  projet_ecole: ["Cahiers", "Livres", "Tables-bancs", "Peinture", "Ordinateurs"],
};
export const needIdeas = (type) => BY_TYPE[type] ?? COMMON;
