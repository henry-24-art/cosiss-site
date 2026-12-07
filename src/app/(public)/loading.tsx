/** Skeleton shown while the page loads (no full-page spinner). */
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-6 px-5 py-20" aria-busy="true" aria-label="Loading">
      <div className="h-14 w-3/4 rounded-lg bg-surface" />
      <div className="h-5 w-1/2 rounded bg-surface" />
      <div className="h-64 rounded-2xl bg-surface" />
    </div>
  );
}
