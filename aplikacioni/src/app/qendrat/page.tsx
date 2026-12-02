import type { Metadata } from "next";
import Qendrat from "@/components/Qendrat";
import { fjalori } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.qendrat };
}

export default async function QendratFaqe() {
  const t = await fjalori();
  return (
    <main className="stack">
      <div>
        <h1>{t.qendrat.titulli}</h1>
        <p className="muted">{t.qendrat.nentitulli}</p>
      </div>
      <Qendrat />
    </main>
  );
}
