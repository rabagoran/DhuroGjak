import "server-only";
import type { DefaultSession, NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getSql } from "./db";
import { verifikoFjalekalimin } from "./fjalekalimi";
import { emailValid, normalizoEmailin } from "./llogaria";

/** Kufijtë kundër provimit të fjalëkalimeve (brute force). */
export const KUFIRI_EMAIL = 5;   // tentativa të gabuara për email në 15 min
export const KUFIRI_IP = 20;     // tentativa të gabuara nga e njëjta IP në 15 min

/** IP-ja e klientit (Vercel e vendos te x-forwarded-for). */
export function ipNgaHeaders(h: Headers | Record<string, unknown> | undefined): string {
  const v = h instanceof Headers ? h.get("x-forwarded-for") : (h?.["x-forwarded-for"] as string | undefined);
  return (v ?? "").split(",")[0].trim().slice(0, 64) || "e-panjohur";
}

/** Gabim që i shfaqet përdoruesit kur ka shumë tentativa (lexohet te faqja e hyrjes). */
export const GABIM_BLLOKUAR = "bllokuar";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/hyrja", error: "/hyrja" },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email",
      credentials: { email: { label: "Email", type: "email" }, fjalekalimi: { label: "Fjalëkalimi", type: "password" } },
      async authorize(credentials, req) {
        const email = normalizoEmailin(String(credentials?.email ?? ""));
        const fjalekalimi = String(credentials?.fjalekalimi ?? "");
        if (!emailValid(email) || fjalekalimi.length === 0 || fjalekalimi.length > 128) return null;
        const ip = ipNgaHeaders(req?.headers as Record<string, unknown> | undefined);
        const sql = getSql();

        const [r] = await sql`
          SELECT
            COUNT(*) FILTER (WHERE email = ${email})::int AS email,
            COUNT(*) FILTER (WHERE ip = ${ip})::int AS ip
          FROM hyrjet
          WHERE lloji = 'hyrje' AND NOT sukses AND krijuar_ne > NOW() - INTERVAL '15 minutes'`;
        if (Number(r.email) >= KUFIRI_EMAIL || Number(r.ip) >= KUFIRI_IP) throw new Error(GABIM_BLLOKUAR);

        const [u] = await sql`
          SELECT id, emri, email, fjalekalimi_hash, versioni_sesionit FROM perdoruesit WHERE email = ${email}`;
        // verifikoFjalekalimin llogarit hash edhe kur përdoruesi s'ekziston (kohë e njëjtë përgjigjeje).
        const ok = await verifikoFjalekalimin(fjalekalimi, u?.fjalekalimi_hash as string | undefined);
        await sql`INSERT INTO hyrjet (lloji, email, ip, sukses) VALUES ('hyrje', ${email}, ${ip}, ${ok})`;
        if (!ok || !u) return null;
        return { id: String(u.id), name: String(u.emri), email: String(u.email), sv: Number(u.versioni_sesionit) };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.sv = (user as { sv?: number }).sv ?? 1;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.uid === "string") {
        session.user.id = token.uid;
        session.user.sv = typeof token.sv === "number" ? token.sv : 1;
      }
      return session;
    },
  },
};

declare module "next-auth" {
  interface Session {
    user: { id: string; sv: number } & DefaultSession["user"];
  }
}
