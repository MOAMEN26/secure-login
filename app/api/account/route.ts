import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { hit } from "@/lib/limit";

const pw = z.string().min(10).max(100);
const email = z.string().email().max(200).transform((s) => s.toLowerCase().trim());
const schemas = {
  register: z.object({ name: z.string().min(2).max(60), email, password: pw }),
  forgot: z.object({ email }),
  reset: z.object({ token: z.string().length(64), password: pw }),
  change: z.object({ current: z.string().max(100), password: pw }),
};
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
const ok = (message: string) => NextResponse.json({ message });
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!hit(`ip:${ip}`, 20, 15 * 60_000)) return bad("Too many attempts. Try again in 15 minutes.", 429);

  const { action, ...body } = await req.json().catch(() => ({}));
  const schema = schemas[action as keyof typeof schemas];
  if (!schema) return bad("Bad request.");
  const p = schema.safeParse(body);
  if (!p.success) return bad("Check your input. Passwords need at least 10 characters.");
  const d = p.data as Record<string, string>;

  if (action === "register") {
    if (!(await db.user.findUnique({ where: { email: d.email } }))) {
      await db.user.create({ data: { email: d.email, name: d.name, password: await bcrypt.hash(d.password, 12) } });
    }
    return ok("Account ready. Log in to continue.");
  }

  if (action === "forgot") {
    const u = await db.user.findUnique({ where: { email: d.email } });
    if (u) {
      const raw = crypto.randomBytes(32).toString("hex");
      await db.resetToken.deleteMany({ where: { userId: u.id } });
      await db.resetToken.create({ data: { userId: u.id, hash: sha(raw), expires: new Date(Date.now() + 30 * 60_000) } });
      // TODO: send by email (Resend, SES...). Until then the link prints in the server console.
      console.log(`[reset link] ${process.env.AUTH_URL ?? "http://localhost:3000"}/?reset=${raw}`);
    }
    return ok("If that email has an account, a reset link is on its way.");
  }

  if (action === "reset") {
    const t = await db.resetToken.findUnique({ where: { hash: sha(d.token) } });
    if (!t || t.expires < new Date()) return bad("This link is invalid or expired. Request a new one.");
    const password = await bcrypt.hash(d.password, 12);
    await db.$transaction([
      db.user.update({ where: { id: t.userId }, data: { password } }),
      db.resetToken.deleteMany({ where: { userId: t.userId } }),
    ]);
    return ok("Password updated. Log in with the new one.");
  }

  const s = await auth();
  const id = (s?.user as { id?: string } | undefined)?.id;
  if (!id) return bad("Log in first.", 401);
  const u = await db.user.findUnique({ where: { id } });
  if (!u?.password || !(await bcrypt.compare(d.current, u.password))) return bad("Current password is wrong.");
  await db.user.update({ where: { id }, data: { password: await bcrypt.hash(d.password, 12) } });
  return ok("Password changed.");
}
