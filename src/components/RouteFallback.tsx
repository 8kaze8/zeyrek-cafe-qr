/** Rota/auth yüklenirken gösterilen hafif tam ekran spinner. */
export function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="h-10 w-10 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
    </div>
  );
}
