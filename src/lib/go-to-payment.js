// Emmène sur la page de l'agrégateur. Un retour en arrière recharge la page : sinon le bouton resterait bloqué.
export function goToPayment(url) {
  window.addEventListener("pageshow", (event) => event.persisted && window.location.reload(), { once: true });
  window.location.assign(url);
}
