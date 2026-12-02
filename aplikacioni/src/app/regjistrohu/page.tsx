import type { Metadata } from "next";
import { FormaRegjistrimit } from "@/components/Hyrja";
import { kthimiISigurt } from "@/lib/kthimi";

export const metadata: Metadata = { title: "Krijo llogari" };

export default async function Regjistrohu({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return (
    <main className="narrow">
      <section className="card stack auth-card">
        <div>
          <h1>Krijo llogari</h1>
          <p className="muted">Regjistrohu një herë. Më pas plotëso profilin e dhuruesit dhe do të njoftohesh vetëm kur dikush afër ka nevojë për grupin tënd.</p>
        </div>
        <FormaRegjistrimit kthehu={kthimiISigurt(callbackUrl)} />
        <p className="hint">Fjalëkalimi ruhet i enkriptuar (scrypt). As stafi nuk mund ta shohë.</p>
      </section>
    </main>
  );
}
