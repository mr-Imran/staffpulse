import { Router } from "express";
import { collections } from "../db.js";
import { verifyToken, verifyEmployee, verifyHR } from "../middleware/auth.js";
import { toObjectId, parseMonth, parseYear } from "../utils.js";

const router = Router();

export const TASKS = ["Sales", "Support", "Content", "Paper-work"];

/** Validates a work entry body; returns { error } or { value }. */
function readWork(body = {}) {
  const task = body.task;
  const hours = Number(body.hours);
  const date = new Date(body.date);
  if (!TASKS.includes(task)) return { error: `Task must be one of: ${TASKS.join(", ")}` };
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return { error: "Hours must be between 0 and 24" };
  if (Number.isNaN(date.getTime())) return { error: "A valid date is required" };
  return { value: { task, hours, date } };
}

/* ---------------------------- Employee ---------------------------- */

/** GET /works/me – the employee's own entries, newest first. */
router.get("/works/me", verifyToken, verifyEmployee, async (req, res) => {
  const { works } = await collections();
  const list = await works.find({ email: req.user.email }).sort({ date: -1, createdAt: -1 }).toArray();
  res.send(list);
});

/** POST /works { task, hours, date } */
router.post("/works", verifyToken, verifyEmployee, async (req, res) => {
  const { error, value } = readWork(req.body);
  if (error) return res.status(400).send({ message: error });
  const { works } = await collections();
  const doc = { ...value, email: req.user.email, name: req.user.name, createdAt: new Date() };
  const result = await works.insertOne(doc);
  res.status(201).send({ ...doc, _id: result.insertedId });
});

/** PATCH /works/:id – edits one of the employee's own entries. */
router.patch("/works/:id", verifyToken, verifyEmployee, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const { error, value } = readWork(req.body);
  if (error) return res.status(400).send({ message: error });
  const { works } = await collections();
  const result = await works.updateOne({ _id, email: req.user.email }, { $set: value });
  if (!result.matchedCount) return res.status(404).send({ message: "Entry not found" });
  res.send(result);
});

/** DELETE /works/:id – deletes one of the employee's own entries. */
router.delete("/works/:id", verifyToken, verifyEmployee, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const { works } = await collections();
  const result = await works.deleteOne({ _id, email: req.user.email });
  if (!result.deletedCount) return res.status(404).send({ message: "Entry not found" });
  res.send(result);
});

/* ------------------------------- HR ------------------------------- */

/**
 * GET /works?email=&month=&year=
 * Every employee's entries for the HR progress page, filterable by
 * employee and by month (month alone uses the current year).
 */
router.get("/works", verifyToken, verifyHR, async (req, res) => {
  const { email, month, year } = req.query;
  const filter = {};
  if (email) filter.email = String(email).toLowerCase();

  const m = parseMonth(month);
  const y = parseYear(year) ?? (m ? new Date().getFullYear() : null);
  if (m && y) {
    filter.date = { $gte: new Date(Date.UTC(y, m - 1, 1)), $lt: new Date(Date.UTC(y, m, 1)) };
  } else if (y) {
    filter.date = { $gte: new Date(Date.UTC(y, 0, 1)), $lt: new Date(Date.UTC(y + 1, 0, 1)) };
  }

  const { works } = await collections();
  const list = await works.find(filter).sort({ date: -1 }).toArray();
  res.send(list);
});

/** GET /works/employees – distinct { name, email } pairs for the filter dropdown. */
router.get("/works/employees", verifyToken, verifyHR, async (_req, res) => {
  const { works } = await collections();
  const list = await works
    .aggregate([
      { $group: { _id: "$email", name: { $first: "$name" } } },
      { $project: { _id: 0, email: "$_id", name: 1 } },
      { $sort: { name: 1 } },
    ])
    .toArray();
  res.send(list);
});

export default router;
