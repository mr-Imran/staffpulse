import { Router } from "express";
import { collections } from "../db.js";
import { verifyToken, verifyAdmin, verifyHR } from "../middleware/auth.js";
import { toObjectId } from "../utils.js";
import { verifyFirebaseIdToken } from "../firebase.js";

const router = Router();

const SELF_ROLES = ["employee", "hr"];

// Defaults for social sign-ups, which don't fill in the registration form.
const SOCIAL_DEFAULTS = { designation: "Junior Associate", salary: 25000 };

/**
 * POST /users  { idToken, name, photo, role, designation, bank_account_no, salary }
 * Saves a user after registration or social login. The email comes from the
 * verified Firebase ID token. Existing users are left untouched, so a social
 * login never overwrites a registered profile. Admin can't be chosen here;
 * social sign-ups are employees with default designation and salary.
 */
router.post("/users", async (req, res) => {
  const body = req.body || {};
  let firebaseUser;
  try {
    firebaseUser = await verifyFirebaseIdToken(body.idToken || "");
  } catch {
    return res.status(401).send({ message: "Invalid or expired login. Please sign in again." });
  }
  const email = firebaseUser.email?.toLowerCase();
  if (!email) return res.status(400).send({ message: "This account has no email address" });
  const isSocial = firebaseUser.firebase?.sign_in_provider !== "password";

  const { users } = await collections();
  const existing = await users.findOne({ email });
  if (existing) return res.send({ message: "User already exists", insertedId: null });

  const salary = Number(body.salary);
  const doc = {
    name: body.name || firebaseUser.name || "",
    email,
    photo: body.photo || firebaseUser.picture || "",
    role: !isSocial && SELF_ROLES.includes(body.role) ? body.role : "employee",
    designation: body.designation || (isSocial ? SOCIAL_DEFAULTS.designation : ""),
    bank_account_no: body.bank_account_no || (isSocial ? `SP-${firebaseUser.uid.slice(0, 10).toUpperCase()}` : ""),
    salary: Number.isFinite(salary) && salary > 0 ? salary : isSocial ? SOCIAL_DEFAULTS.salary : 0,
    isVerified: false,
    isFired: false,
    createdAt: new Date(),
  };
  const result = await users.insertOne(doc);
  res.status(201).send(result);
});

/** GET /users/me – the logged-in user's own profile. */
router.get("/users/me", verifyToken, async (req, res) => {
  const { users } = await collections();
  const user = await users.findOne({ email: req.decoded.email });
  if (!user) return res.status(404).send({ message: "User not found" });
  res.send(user);
});

/** GET /users/role/:email – role lookup for client-side route guards. */
router.get("/users/role/:email", verifyToken, async (req, res) => {
  const email = req.params.email.toLowerCase();
  if (email !== req.decoded.email) return res.status(403).send({ message: "Forbidden access" });
  const { users } = await collections();
  const user = await users.findOne({ email }, { projection: { role: 1, isFired: 1 } });
  res.send({ role: user?.role || "employee", isFired: !!user?.isFired });
});

/* ------------------------------- HR ------------------------------- */

/** GET /employees – every employee (role "employee") for the HR table. */
router.get("/employees", verifyToken, verifyHR, async (_req, res) => {
  const { users } = await collections();
  const list = await users.find({ role: "employee" }).sort({ createdAt: -1 }).toArray();
  res.send(list);
});

/** PATCH /employees/:id/verify – toggles an employee's verified status. */
router.patch("/employees/:id/verify", verifyToken, verifyHR, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const { users } = await collections();
  const user = await users.findOne({ _id, role: "employee" });
  if (!user) return res.status(404).send({ message: "Employee not found" });
  const isVerified = !user.isVerified;
  await users.updateOne({ _id }, { $set: { isVerified } });
  res.send({ isVerified });
});

/**
 * GET /employees/:id/details – profile plus paid salaries, for the
 * HR details page (salary vs month bar chart). :id is the user's _id.
 */
router.get("/employees/:id/details", verifyToken, verifyHR, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const { users, payroll } = await collections();
  const user = await users.findOne(
    { _id },
    { projection: { name: 1, email: 1, photo: 1, designation: 1, role: 1, salary: 1 } }
  );
  if (!user) return res.status(404).send({ message: "Employee not found" });
  const payments = await payroll
    .find({ employeeEmail: user.email, status: "paid" })
    .sort({ year: 1, month: 1 })
    .project({ month: 1, year: 1, amount: 1, paidAt: 1 })
    .toArray();
  res.send({ user, payments });
});

/* ------------------------------ Admin ------------------------------ */

/** GET /admin/users – all verified employees and every HR. */
router.get("/admin/users", verifyToken, verifyAdmin, async (_req, res) => {
  const { users } = await collections();
  const list = await users
    .find({ $or: [{ role: "employee", isVerified: true }, { role: "hr" }] })
    .sort({ createdAt: -1 })
    .toArray();
  res.send(list);
});

/** PATCH /admin/users/:id/make-hr – promotes a verified employee to HR. */
router.patch("/admin/users/:id/make-hr", verifyToken, verifyAdmin, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const { users } = await collections();
  const result = await users.updateOne(
    { _id, role: "employee", isFired: { $ne: true } },
    { $set: { role: "hr" } }
  );
  if (!result.matchedCount) return res.status(404).send({ message: "Employee not found" });
  res.send(result);
});

/** PATCH /admin/users/:id/fire – fires a user; they can no longer log in. */
router.patch("/admin/users/:id/fire", verifyToken, verifyAdmin, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const { users } = await collections();
  const result = await users.updateOne(
    { _id, role: { $ne: "admin" } },
    { $set: { isFired: true, firedAt: new Date() } }
  );
  if (!result.matchedCount) return res.status(404).send({ message: "User not found" });
  res.send(result);
});

/** PATCH /admin/users/:id/salary { salary } – salary can only go up. */
router.patch("/admin/users/:id/salary", verifyToken, verifyAdmin, async (req, res) => {
  const _id = toObjectId(req.params.id);
  const salary = Number(req.body?.salary);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  if (!Number.isFinite(salary) || salary <= 0) {
    return res.status(400).send({ message: "A positive salary is required" });
  }
  const { users } = await collections();
  const user = await users.findOne({ _id });
  if (!user) return res.status(404).send({ message: "User not found" });
  if (salary <= (user.salary || 0)) {
    return res.status(400).send({ message: "Salary can only be increased" });
  }
  await users.updateOne({ _id }, { $set: { salary } });
  res.send({ salary });
});

export default router;
