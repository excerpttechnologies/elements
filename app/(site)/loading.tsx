export default function SiteLoading() {
  return (
    <div className="container-x py-16" role="status" aria-live="polite">
      <span className="sr-only">Loading page content</span>
      <div className="h-3 w-24 animate-pulse bg-line" />
      <div className="mt-5 h-12 w-2/3 max-w-xl animate-pulse bg-line/80" />
      <div className="mt-4 h-3 w-full max-w-lg animate-pulse bg-line/60" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="aspect-[4/3] animate-pulse border border-line bg-paper-deep" />
        ))}
      </div>
    </div>
  );
}
