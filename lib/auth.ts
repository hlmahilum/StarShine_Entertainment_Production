import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { db, hasDatabase } from "./prisma";
import { email } from "./validations";
import { rateLimit, requestIdentity } from "./rate-limit";
declare module "next-auth" {
  interface Session {
    adminId?: string;
    sessionVersion?: number;
  }
}
const fakeHash = "$2b$12$iqeDPpe2tucbU/VMxOaP3.JCEL3IQlaD18cS93b.BBNij3HGvwZ3G";
export const { auth, handlers, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials, request) => {
        const parsed = z
          .object({
            email,
            password: z
              .string()
              .min(1)
              .refine((s) => Buffer.byteLength(s) <= 72),
          })
          .safeParse(credentials);
        if (!hasDatabase || !parsed.success) return null;
        const { email: address, password } = parsed.data;
        if (
          !(await rateLimit(
            "login-ip",
            requestIdentity(request.headers),
            30,
            15,
          )) ||
          !(await rateLimit("login-account", address, 10, 15))
        )
          return null;
        const user = await db.user.findUnique({ where: { email: address } });
        const match = await compare(password, user?.passwordHash || fakeHash);
        if (!user?.active || !match) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user)
        token.sessionVersion = (
          user as typeof user & { sessionVersion: number }
        ).sessionVersion;
      return token;
    },
    session({ session, token }) {
      session.adminId = token.sub;
      session.sessionVersion = Number(token.sessionVersion);
      return session;
    },
  },
});
