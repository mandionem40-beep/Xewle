import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { SETTINGS_KEY, loadPricing, normalizePricing } from "@/lib/plans";
import { forget, remember } from "@/lib/memo";

// Barème public (page Tarifs) : seuls les taux et les prix sont exposés.
export const getPricing = createServerFn({ method: "GET" }).handler(({ context }) =>
  remember("pricing", 60_000, () => loadPricing(context.getDb().asServiceRole)),
);

const rate = z.number().min(0).max(30);

export const savePricing = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      commissions: z.object({
        decouverte: z.object({ tickets: rate, gifts: rate }),
        pack: z.object({ tickets: rate, gifts: rate }),
        pro: z.object({ tickets: rate, gifts: rate }),
      }),
      pack_price: z.number().min(0).max(2000000),
      pro_price: z.number().min(0).max(2000000),
      payment_number: z.string().max(40),
      orange_number: z.string().max(40),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Accès réservé"), { status: 403 });
    }

    const b = context.getDb().asServiceRole;
    const payload = normalizePricing(data);
    const result = await b.entities.PlatformSetting.filter(
      { key: SETTINGS_KEY },
      { limit: 1 },
    );
    forget("pricing");
    const existing = (Array.isArray(result) ? result : result?.items ?? [])[0];

    if (existing) await b.entities.PlatformSetting.update(existing.id, payload);
    else await b.entities.PlatformSetting.create({ key: SETTINGS_KEY, ...payload });

    return payload;
  });