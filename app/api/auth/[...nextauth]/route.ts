
import { prisma } from "@/lib/prisma";
import NextAuth, { NextAuthOptions } from "next-auth"
import Github from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
export const authOptions: NextAuthOptions =({
  providers: [
  GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!
  }),
   Github({
    clientId: process.env.AUTH_GITHUB_ID!,
    clientSecret: process.env.AUTH_GITHUB_SECRET!
  })
],
callbacks: {
    
    async signIn({ user }) {
      // Here you can do custom stuff on first sign-in
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email ?? "" },
      });

      if (!existingUser) {
        // First time login → save extra info
        await prisma.user.create({
          data: {
            name: user.name,
            email: user.email,
            image: user.image,  
          },
        }); 
      }

      return true;
    },
    async redirect({ url, baseUrl }) {
        // Always send them to dashboard after login
        return "/dashboard";
    }
}
})
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST }