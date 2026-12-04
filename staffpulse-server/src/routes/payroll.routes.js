import { Router } from "express";
import Stripe from "stripe";
import { collections } from "../db.js";
import { verifyToken, verifyAdmin, verifyHR, verifyEmployee } from "../middleware/auth.js";
import { toObjectId, parseMonth, parseYear } from "../utils.js";

const router = Router();

let stripeClient = null;
function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
  stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
}

// One payroll record per employee per month: the database enforces it too.
let indexReady = null;
async function payrollCollection() {
  const { payroll } = await collections();
  indexReady ??= payroll
    .createIndex({ employeeEmail: 1, month: 1, year: 1 }, { unique: true, name: "one_per_month" })
    .catch((err) => {
      indexReady = null;
      throw err;
    });
  await indexReady;
  return payroll;
}

/* ------------------------------- HR ------------------------------- */

/**
 * POST /payroll { employeeId, month, year }
 * HR asks the admin to pay a verified employee's salary for a month.
 * The amount is read from the database, never from the request.
 */
router.post("/payroll", verifyToken, verifyHR, async (req, res) => {
  const _id = toObjectId(req.body?.employeeId);
  const month = parseMonth(req.body?.month);
  const year = parseYear(req.body?.year);
  if (!_id) return res.status(400).send({ message: "Invalid employee id" });
  if (!month || !year) return res.status(400).send({ message: "A valid month and year are required" });

  const { users } = await collections();
  const employee = await users.findOne({ _id, role: "employee" });
  if (!employee) return res.status(404).send({ message: "Employee not found" });
  if (!employee.isVerified) return res.status(400).send({ message: "Only verified employees can be paid" });
  if (employee.isFired) return res.status(400).send({ message: "This employee has been fired" });
  if (!(employee.salary > 0)) return res.status(400).send({ message: "This employee has no salary set" });

  const payroll = await payrollCollection();
  const doc = {
    employeeId: employee._id,
    employeeName: employee.name,
    employeeEmail: employee.email,
    designation: employee.designation,
    bank_account_no: employee.bank_account_no,
    amount: employee.salary,
    month,
    year,
    status: "pending",
    requestedBy: req.user.email,
    requestedAt: new Date(),
    paidAt: null,
    transactionId: null,
  };
  try {
    const result = await payroll.insertOne(doc);
    res.status(201).send({ ...doc, _id: result.insertedId });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).send({ message: "A salary request for this month already exists" });
    }
    throw err;
  }
});

/* ------------------------------ Admin ------------------------------ */

/** GET /payroll – every request, unpaid ones first. */
router.get("/payroll", verifyToken, verifyAdmin, async (_req, res) => {
  const payroll = await payrollCollection();
  const list = await payroll
    .aggregate([
      { $addFields: { _paid: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] } } },
      { $sort: { _paid: 1, requestedAt: -1 } },
      { $project: { _paid: 0 } },
    ])
    .toArray();
  res.send(list);
});

/** POST /payroll/:id/payment-intent – starts a Stripe payment for a request. */
router.post("/payroll/:id/payment-intent", verifyToken, verifyAdmin, async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  const payroll = await payrollCollection();
  const record = await payroll.findOne({ _id });
  if (!record) return res.status(404).send({ message: "Payroll request not found" });
  if (record.status === "paid") return res.status(409).send({ message: "This salary is already paid" });

  const intent = await stripe().paymentIntents.create({
    amount: Math.round(record.amount * 100),
    currency: "usd",
    payment_method_types: ["card"],
    metadata: { payrollId: String(record._id), employeeEmail: record.employeeEmail },
    description: `Salary ${record.month}/${record.year} – ${record.employeeEmail}`,
  });
  res.send({ clientSecret: intent.client_secret, amount: record.amount });
});

/**
 * PATCH /payroll/:id/pay { paymentIntentId }
 * Confirms the payment with Stripe before marking the request paid,
 * so the client can't mark a salary paid without paying it.
 */
router.patch("/payroll/:id/pay", verifyToken, verifyAdmin, async (req, res) => {
  const _id = toObjectId(req.params.id);
  const paymentIntentId = req.body?.paymentIntentId;
  if (!_id) return res.status(400).send({ message: "Invalid id" });
  if (!paymentIntentId) return res.status(400).send({ message: "paymentIntentId is required" });

  const intent = await stripe().paymentIntents.retrieve(paymentIntentId);
  if (intent.status !== "succeeded" || intent.metadata?.payrollId !== String(_id)) {
    return res.status(400).send({ message: "Payment has not been completed" });
  }

  const payroll = await payrollCollection();
  const paidAt = new Date();
  const result = await payroll.updateOne(
    { _id, status: "pending" },
    { $set: { status: "paid", paidAt, transactionId: intent.id, paidBy: req.user.email } }
  );
  if (!result.matchedCount) return res.status(409).send({ message: "This salary is already paid" });
  res.send({ status: "paid", paidAt, transactionId: intent.id });
});

/* ---------------------------- Employee ---------------------------- */

/**
 * GET /payments/me?page=1&limit=5
 * The employee's paid salaries, earliest month first, paginated.
 */
router.get("/payments/me", verifyToken, verifyEmployee, async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 50);
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const filter = { employeeEmail: req.user.email, status: "paid" };

  const payroll = await payrollCollection();
  const [total, payments] = await Promise.all([
    payroll.countDocuments(filter),
    payroll
      .find(filter)
      .sort({ year: 1, month: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .project({ month: 1, year: 1, amount: 1, transactionId: 1, paidAt: 1 })
      .toArray(),
  ]);
  res.send({ payments, total, page, totalPages: Math.max(Math.ceil(total / limit), 1) });
});

export default router;
