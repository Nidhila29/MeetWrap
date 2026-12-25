import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";

const app = express();

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: clientUrl,
  })
);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/v1/users", userRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  console.error("Unhandled server error:", err.message);
  return res.status(500).json({ message: "Internal server error" });
});

export default app;
