import { Router } from "express";
import { collections } from "../db.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** POST /messages { name?, email, message } – public Contact Us form. */
router.post("/messages", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const message = String(req.body?.message || "").trim();
  const name = String(req.body?.name || "").trim().slice(0, 100);
  if (!EMAIL_RE.test(email)) return res.status(400).send({ message: "A valid email is required" });
  if (!message) return res.status(400).send({ message: "Message can't be empty" });
  if (message.length > 2000) return res.status(400).send({ message: "Message is too long" });

  const { messages } = await collections();
  const result = await messages.insertOne({ name, email, message, createdAt: new Date() });
  res.status(201).send(result);
});

/** GET /messages – admin reads visitor messages, newest first. */
router.get("/messages", verifyToken, verifyAdmin, async (_req, res) => {
  const { messages } = await collections();
  res.send(await messages.find().sort({ createdAt: -1 }).toArray());
});

export default router;
