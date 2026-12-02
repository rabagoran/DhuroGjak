import type { Metadata } from "next";
import { FormaHyrjes } from "@/components/Hyrja";
import { kthimiISigurt } from "@/lib/kthimi";

export const metadata: Metadata = { title: "Hyrja" };

const MESAZHET: Record<string, string> = {
  fjalekalimi: "Fjalëkalimi u ndryshua. Hyr me fjalëkalimin e ri.",
  regjistruar: "Llogaria u krijua. Hyr me email-in dhe fjalëkalimin.",
};

export default async function HyrjaFaqe({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; m?: string }> }) {
  const { callbackUrl, m } = await searchParams;
  return (
    <main className="narrow">
      <section className="card stack auth-card">
        <div>
          <h1>Hyr në llogari</h1>
          <p className="muted">Lista e kërkesave është publike. Llogaria nevojitet për t’u regjistruar si dhurues, për të postuar kërkesë ose për të konfirmuar pjesëmarrjen.</p>
        </div>
        <FormaHyrjes kthehu={kthimiISigurt(callbackUrl)} mesazh={m ? MESAZHET[m] : undefined} />
      </section>
    </main>
  );
}
