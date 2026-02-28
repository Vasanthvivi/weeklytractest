"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app error]", error);
  }, [error]);

  return (
    <div className="text-center py-24 px-4">
      <div className="text-6xl mb-4">⚠️</div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Something went wrong
      </h1>
      <p className="text-gray-500 mb-8 text-sm max-w-md mx-auto">
        {error.message
          ? error.message
          : "An unexpected error occurred. Please try again."}
      </p>
      <button
        onClick={reset}
        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 active:scale-95 transition-all"
      >
        Try again
      </button>
    </div>
  );
}

