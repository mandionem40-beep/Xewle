import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { computeFinances } from "@/lib/finance";

const refuse = (message, status) => Object.assign(new Error(message), { status });

// Le numéro à créditer n'est jamais réaffiché en entier.
const maskPhone = (phone) => `•••• ${String(phone || "").replace(/\D/g, "").slice(-2)}`;

export const getMyFinances = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const finances = await computeFinances(context.getDb().asServiceRole, context.user.id);
    return {
      ...finances,
      withdrawals: finances.withdrawals.map(({ id, amount, method, phone, status, note, reference, created_date }) => ({
        id,
        amount,
        method,
        status,
        reference,
        created_date,
        note: note || "",
        phone: maskPhone(phone),
      })),
    };
  });

export const requestWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      amount: z.number().int().min(500).max(50000000),
      method: z.enum(["wave", "orange_money"]),
      phone: z.string().trim().min(7).max(40),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = context.getDb().asServiceRole;
    const { available, withdrawals } = await computeFinances(b, context.user.id);
    if (withdrawals.some((request) => request.status === "en_attente")) {
      throw refuse("Une demande est déjà en cours de traitement.", 409);
    }
    if (data.amount > available) throw refuse("Montant supérieur au solde disponible", 400);

    const reference = `RT-${Date.now().toString(36).slice(-5).toUpperCase()}`;
    await b.entities.Withdrawal.create({
      host_id: context.user.id,
      amount: data.amount,
      method: data.method,
      phone: data.phone,
      status: "en_attente",
      reference,
    });
    return { ok: true, reference };
  });
