"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/login/actions";
export function Login() {
  const [message, action, pending] = useActionState(login, "");
  return (
    <form className="form" action={action}>
      <label>
        Email Address
        <input type="email" name="email" required autoComplete="username" />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
        />
      </label>
      <button type="submit" className="button solid" disabled={pending}>
        {pending ? "Signing In…" : "Sign In"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
