import { Link } from "react-router";

function NotFound() {
  return (
    <div className="text-center py-24 bg-white border border-stone-200 p-8">
      <p className="text-xs uppercase tracking-[0.18em] text-stone-500 mb-2">Error</p>
      <h1 className="text-6xl font-semibold text-stone-900 mb-3">404</h1>
      <p className="text-base text-stone-500 mb-6">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link
        to="/"
        className="inline-block bg-stone-900 hover:bg-stone-800 text-white px-6 py-3 text-xs uppercase tracking-[0.14em] font-semibold"
      >
        Return Home &rarr;
      </Link>
    </div>
  );
}

export default NotFound;
