import { Router } from "express";
import { collections } from "../db.js";

const router = Router();

/**
 * GET /stats – public, live company numbers for the home page:
 * team size, hours logged, salaries paid, and hours per task.
 */
router.get("/stats", async (_req, res) => {
  const { users, works, payroll } = await collections();
  const [team, hours, paid, byTask] = await Promise.all([
    users.countDocuments({ role: { $in: ["employee", "hr"] }, isFired: { $ne: true } }),
    works.aggregate([{ $group: { _id: null, total: { $sum: "$hours" }, entries: { $sum: 1 } } }]).toArray(),
    payroll.aggregate([
      { $match: { status: "paid" } },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]).toArray(),
    works.aggregate([
      { $group: { _id: "$task", hours: { $sum: "$hours" } } },
      { $project: { _id: 0, task: "$_id", hours: 1 } },
      { $sort: { hours: -1 } },
    ]).toArray(),
  ]);
  res.send({
    teamSize: team,
    hoursLogged: hours[0]?.total || 0,
    workEntries: hours[0]?.entries || 0,
    salariesPaid: paid[0]?.total || 0,
    paymentsMade: paid[0]?.count || 0,
    hoursByTask: byTask,
  });
});

export default router;
