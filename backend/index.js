import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";
import bbpsRoutes from "./routes/bbpsRoutes.js";

const app = express();
const PORT = process.env.PORT || 5050;

// CORS for local frontend & webhook testing
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: "2mb" }));
app.use(express.text({ type: ["text/plain", "application/xml", "text/xml"], limit: "2mb" }));

connectDB();

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Recharg BBPS BillAvenue v2.8.7 Backend",
    mode: (process.env.BBPS_MODE || "sandbox").toLowerCase(),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/bbps", bbpsRoutes);

app.listen(PORT, () => {
  console.log(`Recharg BBPS backend running on http://localhost:${PORT}`);
});
