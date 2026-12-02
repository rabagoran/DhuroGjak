import type { Metadata } from "next";
import { FormaHyrjes } from "@/components/Hyrja";
import { kthimiISigurt } from "@/lib/kthimi";
import { fjalori } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.hyrja };
}

export default async function HyrjaFaqe({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; m?: string }> }) {
  const { callbackUrl, m } = await searchParams;
  const t = await fjalori();
  return (
    <main className="narrow">
      <section className="card stack auth-card">
        <div>
          <h1>{t.llogaria.hyrjaTitulli}</h1>
          <p className="muted">{t.llogaria.hyrjaNentitulli}</p>
        </div>
        <FormaHyrjes kthehu={kthimiISigurt(callbackUrl)} mesazh={m ? t.llogaria.mesazhet[m] : undefined} />
      </section>
    </main>
  );
}
