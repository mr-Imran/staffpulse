import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./src/routes/auth.routes.js";
import usersRoutes from "./src/routes/users.routes.js";
import worksRoutes from "./src/routes/works.routes.js";
import payrollRoutes from "./src/routes/payroll.routes.js";
import messagesRoutes from "./src/routes/messages.routes.js";
import statsRoutes from "./src/routes/stats.routes.js";

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_URLS || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.send({ name: "StaffPulse API", status: "running" });
});

app.use(authRoutes);
app.use(usersRoutes);
app.use(worksRoutes);
app.use(payrollRoutes);
app.use(messagesRoutes);
app.use(statsRoutes);

// 404 + error handlers
app.use((_req, res) => res.status(404).send({ message: "Route not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).send({ message: err.message || "Internal server error" });
});

if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`StaffPulse API listening on port ${port}`));
}

export default app;
