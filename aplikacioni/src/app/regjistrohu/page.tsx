import type { Metadata } from "next";
import { FormaRegjistrimit } from "@/components/Hyrja";
import { kthimiISigurt } from "@/lib/kthimi";
import { fjalori } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.regjistrohu };
}

export default async function Regjistrohu({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  const t = await fjalori();
  return (
    <main className="narrow">
      <section className="card stack auth-card">
        <div>
          <h1>{t.llogaria.regjistrimiTitulli}</h1>
          <p className="muted">{t.llogaria.regjistrimiNentitulli}</p>
        </div>
        <FormaRegjistrimit kthehu={kthimiISigurt(callbackUrl)} />
        <p className="hint">{t.llogaria.scrypt}</p>
      </section>
    </main>
  );
}
