import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { computeFinances } from "@/lib/finance";

// La caisse de Xéwlé : réservée au super administrateur.
const refuse = (message, status) => Object.assign(new Error(message), { status });
const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);

function cashier(context) {
  if (context.user.role !== "admin") throw refuse("Accès réservé", 403);
  return context.getDb().asServiceRole;
}

async function lookup(b, entity, ids) {
  const found = await Promise.all([...new Set(ids.filter(Boolean))].map((id) => b.entities[entity].get(id).catch(() => null)));
  return Object.fromEntries(found.filter(Boolean).map((item) => [item.id, item]));
}

export const getCashDesk = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") return { receipts: [], withdrawals: [] };
    const b = cashier(context);
    const [paid, requests] = await Promise.all([
      b.entities.Checkout.filter({ status: { $in: ["paye", "doublon"] } }, { sort: "-paid_at", limit: 12 }),
      b.entities.Withdrawal.filter({ status: "en_attente" }, { sort: "created_date", limit: 50 }),
    ]);
    const withdrawals = asArray(requests);
    const [hosts, finances] = await Promise.all([
      lookup(b, "User", withdrawals.map((item) => item.host_id)),
      Promise.all(withdrawals.map((item) => computeFinances(b, item.host_id))),
    ]);

    return {
      receipts: asArray(paid).map(({ id, label, amount, provider, mode, status, paid_at }) => ({
        id,
        label: label || "",
        amount: Number(amount) || 0,
        provider,
        test: mode === "test",
        refund: status === "doublon",
        paid_at,
      })),
      withdrawals: withdrawals.map(({ id, amount, method, phone, reference, created_date, host_id }, index) => ({
        id,
        amount: Number(amount) || 0,
        method,
        phone,
        reference: reference || "",
        created_date,
        organizer: hosts[host_id]?.full_name || hosts[host_id]?.email || "Organisateur inconnu",
        email: hosts[host_id]?.email || "",
        covered: finances[index].balance >= 0,
        collected: finances[index].net,
        remaining: finances[index].balance,
      })),
    };
  });

export const decideWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), accept: z.boolean(), note: z.string().trim().max(200).optional() }))
  .handler(async ({ data, context }) => {
    const b = cashier(context);
    const request = await b.entities.Withdrawal.get(data.id);
    if (data.accept) {
      const { balance } = await computeFinances(b, request.host_id);
      if (balance < 0) throw refuse("L'argent encaissé ne couvre pas ce retrait", 409);
    }
    const result = await b.entities.Withdrawal.updateMany(
      { id: request.id, status: "en_attente" },
      {
        $set: {
          status: data.accept ? "traite" : "refuse",
          processed_at: new Date().toISOString(),
          note: data.note || "",
        },
      },
    );
    if (result.updated !== 1) throw refuse("Cette demande a déjà été traitée", 409);
    return { ok: true };
  });
