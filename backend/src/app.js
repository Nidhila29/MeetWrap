import express from "express";
import cors from "cors";

const app = express();

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: clientUrl,
  })
);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

export default app;
