// Demande la photo à la taille affichée : une vignette n'a pas besoin du fichier plein écran.
export const sizedPhoto = (url, width) =>
  /^https:\/\/images\.unsplash\.com\//.test(url || "") ? url.replace(/([?&])w=\d+/, `$1w=${width}`) : url;
