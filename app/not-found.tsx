import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center py-24 px-4">
      <div className="text-6xl mb-4">🔍</div>
      <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
      <p className="text-gray-500 mb-8 text-sm">
        This page doesn&apos;t exist or was moved.
      </p>
      <Link
        href="/"
        className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 active:scale-95 transition-all"
      >
        Go Home
      </Link>
    </div>
  );
}

