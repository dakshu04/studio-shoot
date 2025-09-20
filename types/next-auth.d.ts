import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;                // 👈 added
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    id: string;                 // 👈 Prisma adapter User always has id
    name?: string | null;
    email?: string | null;
    image?: string | null;
  }
}
