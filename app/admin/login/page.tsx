import Link from "next/link";
import { redirect } from "next/navigation";
import { Login } from "@/components/admin/login";
import { currentAdmin } from "@/lib/permissions";
import { hasDatabase } from "@/lib/prisma";
export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin/dashboard");
  return (
    <main className="admin-login panel padding">
      <Link className="text-link" href="/">
        StarShine Home
      </Link>
      <h1>Administrator Sign In</h1>
      {hasDatabase && process.env.AUTH_SECRET ? (
        <Login />
      ) : (
        <p>
          Configure the database and authentication secret to enable admin
          sign-in.
        </p>
      )}
    </main>
  );
}
