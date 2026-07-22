import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();

type Session = typeof authClient.$Infer.Session;
type User = Session["user"];

export { authClient };
export type { Session, User };
