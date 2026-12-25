import { createAuthClient } from "better-auth/react";

// Use current origin so auth calls work from any subdomain (myedustore.localhost:3000, etc.)
const baseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const authClient = createAuthClient({
  baseURL,
}) as any;

export const signIn = authClient.signIn as ReturnType<
  typeof createAuthClient
>["signIn"];
export const signUp = authClient.signUp as ReturnType<
  typeof createAuthClient
>["signUp"];
export const signOut = authClient.signOut as ReturnType<
  typeof createAuthClient
>["signOut"];
export const useSession = authClient.useSession as ReturnType<
  typeof createAuthClient
>["useSession"];

