require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const { connectDB } = require("./src/db");
const v1Routes = require("./src/routes/v1");
const candidateRoutes = require("./src/routes/candidate");

const app = express();

const corsOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: corsOrigins.length === 1 && corsOrigins[0] === "*" ? true : corsOrigins,
    credentials: true,
  }),
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(__dirname, "src", "uploads")));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "ai-hire-backend", time: new Date().toISOString() });
});

// Recruiter surface — matches lib/api.ts and lib/auth.ts on the frontend.
app.use("/api/v1", v1Routes);

// Candidate surface — matches lib/candidateApi.ts on the frontend.
app.use("/api", candidateRoutes);

app.use((req, res) => {
  res.status(404).json({ detail: `Not found: ${req.method} ${req.originalUrl}` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    detail: err.publicMessage || err.message || "Internal server error",
  });
});

const PORT = Number(process.env.PORT) || 4000;

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`AI_Hire backend listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
