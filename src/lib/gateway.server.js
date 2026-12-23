import { createHmac, timingSafeEqual } from "node:crypto";
import { PAYMENT_PROVIDERS } from "@/lib/payment-providers";

// Dialogue avec l'agrégateur. Les clés ne sortent jamais du serveur.
const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const HOSTS = { paydunya: "https://app.paydunya.com", paytech: "https://paytech.sn" };

const isComplete = (record) =>
  PAYMENT_PROVIDERS.find((item) => item.id === record.provider)?.fields.every(({ name }) => record[name]) ?? false;

export async function activeGateway(b) {
  const enabled = asArray(await b.entities.PaymentProvider.filter({ enabled: true }, { limit: 5 }));
  return enabled.find(isComplete) ?? null;
}

export async function gatewayFor(b, provider) {
  return asArray(await b.entities.PaymentProvider.filter({ provider }, { limit: 1 }))[0] ?? null;
}

async function call(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12_000) });
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Réponse illisible de l'agrégateur (${response.status})`);
  }
}

const paydunyaUrl = (record, mode, path) =>
  `${record.api_url || HOSTS.paydunya}/${mode === "live" ? "api" : "sandbox-api"}/v1/checkout-invoice/${path}`;

const paydunyaHeaders = (record) => ({
  "Content-Type": "application/json",
  "PAYDUNYA-MASTER-KEY": record.master_key,
  "PAYDUNYA-PRIVATE-KEY": record.secret_key,
  "PAYDUNYA-TOKEN": record.api_token,
});

export async function openPaymentPage(record, { id, amount, label, returnUrl, notifyUrl, siteUrl }) {
  let token;
  let url;
  let problem;
  if (record.provider === "paydunya") {
    const answer = await call(paydunyaUrl(record, record.mode, "create"), {
      method: "POST",
      headers: paydunyaHeaders(record),
      body: JSON.stringify({
        invoice: { total_amount: amount, description: label },
        store: { name: "Xéwlé", website_url: siteUrl },
        custom_data: { checkout: id },
        actions: { return_url: returnUrl, cancel_url: returnUrl, callback_url: notifyUrl },
      }),
    });
    if (answer.response_code === "00") ({ token, response_text: url } = answer);
    else problem = answer.response_text;
  } else {
    const answer = await call(`${record.api_url || HOSTS.paytech}/api/payment/request-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json", API_KEY: record.master_key, API_SECRET: record.secret_key },
      body: JSON.stringify({
        item_name: label,
        item_price: amount,
        currency: "XOF",
        ref_command: id,
        command_name: label,
        env: record.mode === "live" ? "prod" : "test",
        ipn_url: notifyUrl,
        success_url: returnUrl,
        cancel_url: returnUrl,
      }),
    });
    if (Number(answer.success) === 1) {
      token = answer.token;
      url = answer.redirect_url || answer.redirectUrl;
    } else problem = answer.message || [answer.error ?? answer.errors].flat().filter(Boolean).join(" ");
  }
  if (!token || !/^https?:\/\//.test(url || "")) {
    throw new Error(String(problem || "L'agrégateur n'a pas ouvert la page de paiement").slice(0, 200));
  }
  return { token: String(token), url };
}

// PayDunya : la seule source de vérité est sa réponse, demandée avec nos clés. PayTech : sa notification signée.
export async function readPayment(record, checkout) {
  if (checkout.provider !== "paydunya") return "ouvert";
  const answer = await call(paydunyaUrl(record, checkout.mode, `confirm/${encodeURIComponent(checkout.token)}`), {
    headers: paydunyaHeaders(record),
  });
  const status = String(answer.status || "").toLowerCase();
  if (status === "completed") {
    const amount = Number(answer.invoice?.total_amount) || 0;
    const mine = !answer.custom_data?.checkout || answer.custom_data.checkout === checkout.id;
    return amount >= Number(checkout.amount) && mine ? "paye" : "ouvert";
  }
  return status === "cancelled" || status === "failed" ? "echoue" : "ouvert";
}

const sameText = (first, second) => {
  const [a, z] = [Buffer.from(first), Buffer.from(String(second || ""))];
  return a.length === z.length && timingSafeEqual(a, z);
};

export function readPaytechNotice(record, checkout, notice) {
  if (notice.ref_command !== checkout.id || !record.master_key || !record.secret_key) return "ouvert";
  const signed = [notice.final_item_price, notice.item_price]
    .filter((amount) => amount !== undefined && amount !== "")
    .find((amount) =>
      sameText(
        createHmac("sha256", record.secret_key).update(`${amount}|${checkout.id}|${record.master_key}`).digest("hex"),
        notice.hmac_compute,
      ),
    );
  if (signed === undefined) return "ouvert";
  if (notice.type_event === "sale_canceled") return "echoue";
  if (notice.type_event !== "sale_complete") return "ouvert";
  // En mode test, PayTech débite un montant au hasard : seul un paiement réel est comparé au prix.
  return checkout.mode === "test" || Number(signed) >= Number(checkout.amount) ? "paye" : "ouvert";
}
