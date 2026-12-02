// Ndërton tekstin e një njoftimi në gjuhën e lexuesit, nga lloji dhe parametrat e ruajtur.
import { fjaloriPer, type Gjuha } from "./index";
import { emriSpitalit } from "./emrat";
import { dozat, formatoAfatin } from "@/lib/format";

export type ParametratENjoftimit = {
  grupi?: string;
  spitali_id?: string | null;
  spitali?: string;
  dozat?: number;
  afati?: string;
  urgjente?: boolean;
  emri?: string;
  n?: number;
  distinktivi?: string | null; // kodi i distinktivit
  arsyeja?: string;            // kodi i arsyes (refuzim / raportim)
  pezulluar?: boolean;
  kufiri?: number;
};

export function tekstiINjoftimit(
  lloji: string,
  p: ParametratENjoftimit | null,
  gjuha: Gjuha,
  rezerve = "",
): { titulli: string; teksti: string } {
  const t = fjaloriPer(gjuha);
  if (!p) return { titulli: "DhuroGjak", teksti: rezerve };
  const spitali = emriSpitalit(p.spitali_id ?? null, p.spitali ?? "", gjuha);
  const grupi = p.grupi ?? "";
  const n = t.njoftim;
  switch (lloji) {
    case "kerkese_e_re":
      return n.kerkese_e_re({ urgjente: !!p.urgjente, grupi, spitali, dozat: dozat(p.dozat ?? 1, gjuha), afati: formatoAfatin(p.afati ?? "", gjuha) });
    case "dhurues_vjen":
      return n.dhurues_vjen({ emri: p.emri ?? "", grupi, spitali, n: p.n ?? 1, dozat: p.dozat ?? 1 });
    case "dhuruesi_anuloi":
      return n.dhuruesi_anuloi({ emri: p.emri ?? "" });
    case "dhurim_konfirmuar":
      return n.dhurim_konfirmuar({ distinktivi: p.distinktivi ? t.profili.statusi.emrat[p.distinktivi]?.emri ?? null : null });
    case "kerkesa_perfundoi":
      return n.kerkesa_perfundoi();
    case "kujtues":
      return n.kujtues();
    case "verifikim_i_ri":
      return n.verifikim_i_ri({ urgjente: !!p.urgjente, grupi, dozat: dozat(p.dozat ?? 1, gjuha), afati: formatoAfatin(p.afati ?? "", gjuha) });
    case "kerkesa_u_verifikua":
      return n.kerkesa_u_verifikua({ spitali, grupi });
    case "kerkesa_u_refuzua":
      return n.kerkesa_u_refuzua({ spitali, grupi, arsyeja: t.arsyetRefuzimit[p.arsyeja ?? ""] ?? "" });
    case "kerkesa_u_raportua":
      return n.kerkesa_u_raportua({ spitali, grupi, pezulluar: !!p.pezulluar, arsyeja: t.arsyetRaportimit[p.arsyeja ?? ""] ?? "", kufiri: p.kufiri ?? 3 });
    default:
      return { titulli: "DhuroGjak", teksti: rezerve };
  }
}
