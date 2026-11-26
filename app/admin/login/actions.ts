"use server";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
export async function login(_state: string, data: FormData) {
  try {
    await signIn("credentials", {
      email: data.get("email"),
      password: data.get("password"),
      redirectTo: "/admin/dashboard",
    });
    return "";
  } catch (error) {
    if (error instanceof AuthError)
      return "Sign-in failed. Check your credentials and try again.";
    throw error;
  }
}
