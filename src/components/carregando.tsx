/** Estado de carregamento (Nielsen 1: visibilidade do status). */
export function Carregando() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Carregando…</span>
      <div className="h-16 w-1/2 animate-pulse rounded-3xl bg-surface-container" />
      <div className="h-28 animate-pulse rounded-2xl bg-surface-container" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse rounded-3xl bg-surface-container" />)}
      </div>
    </div>
  );
}
