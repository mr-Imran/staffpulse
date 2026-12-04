import { Router } from "express";
import { collections } from "../db.js";
import { signToken } from "../middleware/auth.js";

const router = Router();

/**
 * POST /jwt  { email }
 * Issues a token containing { email, role }. Fired users are refused,
 * which is how a fired account is prevented from logging in.
 */
router.post("/jwt", async (req, res) => {
  const email = req.body?.email?.toLowerCase();
  if (!email) return res.status(400).send({ message: "Email is required" });

  const { users } = await collections();
  const user = await users.findOne({ email });
  if (user?.isFired) {
    return res.status(403).send({ message: "This account has been terminated. Please contact the admin." });
  }

  const role = user?.role || "employee";
  res.send({ token: signToken({ email, role }), role });
});

export default router;
