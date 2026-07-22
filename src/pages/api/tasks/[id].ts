import type { NextApiRequest, NextApiResponse } from "next";

type ApiResponse = {
  message: string;
};

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>,
) {
  if (req.method === "GET") {
    return res
      .status(501)
      .json({ message: "GET /api/tasks/:id not implemented" });
  }

  if (req.method === "PATCH") {
    return res
      .status(501)
      .json({ message: "PATCH /api/tasks/:id not implemented" });
  }

  if (req.method === "DELETE") {
    return res
      .status(501)
      .json({ message: "DELETE /api/tasks/:id not implemented" });
  }

  res.setHeader("Allow", ["GET", "PATCH", "DELETE"]);
  return res.status(405).json({ message: `Method ${req.method} not allowed` });
}
