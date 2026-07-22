import type { NextApiRequest, NextApiResponse } from "next";

type ApiResponse = {
  message: string;
};

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>,
) {
  if (req.method === "GET") {
    return res.status(501).json({ message: "GET /api/tasks not implemented" });
  }

  if (req.method === "POST") {
    return res.status(501).json({ message: "POST /api/tasks not implemented" });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ message: `Method ${req.method} not allowed` });
}
