export default function GabimFushe({ teksti }: { teksti?: string }) {
  if (!teksti) return null;
  return <p className="field-error" role="alert">{teksti}</p>;
}
