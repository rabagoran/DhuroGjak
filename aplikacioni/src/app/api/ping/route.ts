export const dynamic = "force-dynamic";

/** Kontroll i lehtë i lidhjes me serverin (për njoftimin “Jeni përsëri online”). */
export function GET() {
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
