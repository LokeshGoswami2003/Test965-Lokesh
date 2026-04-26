const express = require("express");
const cors = require("cors");
const { ZodError } = require("zod");
const releaseRoutes = require("./routes/releases");

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/releases", releaseRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation error",
      details: err.issues.map((issue) => issue.message),
    });
  }

  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
