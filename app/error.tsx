"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap section stack">
      <h1>Something went wrong</h1>
      <p>Try again in a moment.</p>
      <div>
        <button className="button solid" onClick={reset}>
          Try Again
        </button>
      </div>
    </main>
  );
}
