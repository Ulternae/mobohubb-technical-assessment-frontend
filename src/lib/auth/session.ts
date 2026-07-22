import "server-only";

import { headers } from "next/headers";
import { auth } from "./auth";

const getServerSession = async () => {
  return auth.api.getSession({ headers: await headers() });
};

export { getServerSession };
