import jwt from "jsonwebtoken";
import { collections } from "../db.js";

const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  return process.env.JWT_SECRET;
};

/** Signs a token that carries the user's email and role. */
export function signToken({ email, role }) {
  return jwt.sign({ email, role }, secret(), { expiresIn: "7d" });
}

/** Verifies the Bearer token and attaches the decoded payload to req.decoded. */
export function verifyToken(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).send({ message: "Unauthorized access" });

  jwt.verify(token, secret(), (err, decoded) => {
    if (err) return res.status(401).send({ message: "Unauthorized access" });
    req.decoded = decoded;
    next();
  });
}

/**
 * Role guard. The token carries the role, but the role is re-checked against
 * the database so a promotion (employee -> HR) or a firing takes effect at once
 * even if an older token is still in use.
 */
export const verifyRole =
  (...roles) =>
  async (req, res, next) => {
    const { users } = await collections();
    const user = await users.findOne(
      { email: req.decoded?.email },
      { projection: { role: 1, isFired: 1, name: 1, email: 1 } }
    );
    if (!user || user.isFired) return res.status(403).send({ message: "Forbidden access" });
    if (!roles.includes(user.role)) return res.status(403).send({ message: "Forbidden access" });
    req.user = user;
    next();
  };

export const verifyAdmin = verifyRole("admin");
export const verifyHR = verifyRole("hr");
export const verifyEmployee = verifyRole("employee");
