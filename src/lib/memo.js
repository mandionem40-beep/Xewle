// Petite mémoire du serveur pour les données PUBLIQUES : un lien partagé sur WhatsApp reçoit beaucoup
// de visites à la fois, alors que la plateforme limite le nombre de calculs par minute.
// Ne jamais y mettre de données propres à un utilisateur.
const entries = new Map();
const MAX_ENTRIES = 300;

export async function remember(key, ttl, load) {
  const known = entries.get(key);
  if (known && known.expires > Date.now()) return known.value;
  if (known?.loading) return known.loading;

  const loading = load().then(
    (value) => {
      if (entries.size >= MAX_ENTRIES) entries.delete(entries.keys().next().value);
      entries.set(key, { value, hasValue: true, expires: Date.now() + ttl });
      return value;
    },
    (error) => {
      // En cas de limite ou de panne passagère, la dernière version connue vaut mieux qu'une page en erreur.
      if (known?.hasValue) {
        entries.set(key, { ...known, loading: undefined, expires: Date.now() + 10_000 });
        return known.value;
      }
      entries.delete(key);
      throw error;
    },
  );
  entries.set(key, { ...known, expires: 0, loading });
  return loading;
}

export const forget = (key) => entries.delete(key);
