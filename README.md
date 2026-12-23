# Xéwlé

Faire-part, billetterie et appels à soutien : un seul lien par événement.

TanStack Start (React 19), Supabase (base, comptes, photos), Vercel.

## Démarrer

```bash
npm install
cp .env.example .env   # puis renseigner les valeurs
npm run dev
npm test               # rejoue la base et vérifie les règles d'accès
```

## Mettre en ligne

1. **Supabase** : exécuter `supabase/migrations/20261222230000_xewle.sql`, puis `supabase/seed.sql`.
2. **Administrateur** : dans l'éditeur SQL, avant sa première connexion :
   ```sql
   insert into private.admin_emails values ('adresse@exemple.com', '6b2ac32bd6a9a52bf883f823');
   ```
   Le compte devient administrateur et propriétaire des pages d'exemple dès que son adresse est confirmée.
3. **Vercel** : importer ce dépôt et ajouter `SUPABASE_SECRET_KEY`. Les deux valeurs publiques sont dans `.env.production`.
4. **Supabase > Authentication > URL Configuration** : mettre l'adresse du site en *Site URL* et `https://adresse-du-site/**` en *Redirect URLs*.
   Garder **Confirm email** activé : c'est ce qui protège le compte administrateur.
5. **Google** (facultatif) et **SMTP** : à régler dans Authentication. Sans SMTP, Supabase n'envoie que très peu d'e-mails.

## Repères

- `src/lib/db.server.js` : accès aux données. `entities` agit comme la personne connectée, `asServiceRole` comme le site.
- `src/lib/server-fns.js` : événements, réponses, cadeaux, tickets, contrôle d'entrée.
- `src/lib/finance-fns.js`, `plans.js` : commissions, formules, retraits.
