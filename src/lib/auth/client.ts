import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();

const { signIn, signOut, useSession } = authClient;

export { authClient, signIn, signOut, useSession };