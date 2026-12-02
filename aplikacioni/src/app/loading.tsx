// Skeleton gjatë ngarkimit nga Neon (shfaqet menjëherë në rrjet të ngadaltë).
export default function Loading() {
  return (
    <main aria-busy="true">
      <div className="skeleton" style={{ height: 30, width: "55%", marginBottom: 16 }} />
      {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 130, marginBottom: 14 }} />)}
    </main>
  );
}
