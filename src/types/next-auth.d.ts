import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: "owner" | "operator";
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role: "owner" | "operator";
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: "owner" | "operator";
  }
}
