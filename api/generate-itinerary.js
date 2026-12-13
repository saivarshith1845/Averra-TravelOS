import { handleItineraryRequest } from "../server/aiService.js";

export default async function handler(req, res) {
  const result = await handleItineraryRequest({
    method: req.method,
    authorization: req.headers.authorization,
    body: req.body,
    env: process.env
  });
  return res.status(result.status).json(result.body);
}
