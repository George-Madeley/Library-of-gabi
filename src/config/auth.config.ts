import NextAuth, { AuthOptions, getServerSession } from "next-auth";
import { Provider } from "next-auth/providers/index";

const providers: Provider[] = [];

export const providerMap = providers.map((provider) => ({
  id: provider.id,
  name: provider.name,
}));

const authOptions: AuthOptions = {
  // Configure one or more authentication providers
  providers: [],
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: "/auth/signin",
  },
};

/**
 * Helper function to get the session on the server without having to import the
 * authOptions object every single time
 * @returns The session object or null
 */
export const getSession = () => getServerSession(authOptions);

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);
