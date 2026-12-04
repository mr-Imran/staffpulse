import { Router } from "express";
import { collections } from "../db.js";
import { signToken } from "../middleware/auth.js";
import { verifyFirebaseIdToken } from "../firebase.js";

const router = Router();

/**
 * POST /jwt  { idToken }
 * Exchanges a Firebase ID token for an API token containing { email, role }.
 * The email is taken from the verified Firebase token, never from the body,
 * so nobody can request a token for someone else's account.
 * Fired users are refused, which is how a fired account is kept from logging in.
 */
router.post("/jwt", async (req, res) => {
  const idToken = req.body?.idToken;
  if (!idToken) return res.status(400).send({ message: "idToken is required" });

  let firebaseUser;
  try {
    firebaseUser = await verifyFirebaseIdToken(idToken);
  } catch {
    return res.status(401).send({ message: "Invalid or expired login. Please sign in again." });
  }
  const email = firebaseUser.email?.toLowerCase();
  if (!email) return res.status(400).send({ message: "This account has no email address" });

  const { users } = await collections();
  const user = await users.findOne({ email });
  if (user?.isFired) {
    return res.status(403).send({ message: "This account has been terminated. Please contact the admin." });
  }

  const role = user?.role || "employee";
  res.send({ token: signToken({ email, role }), role });
});

export default router;
