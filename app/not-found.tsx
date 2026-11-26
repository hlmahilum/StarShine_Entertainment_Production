import Link from "next/link";
export default function NotFound() {
  return (
    <main className="wrap section stack">
      <h1>Page not found</h1>
      <p>This page may have moved or been removed.</p>
      <Link className="text-link" href="/">
        Return Home
      </Link>
    </main>
  );
}
