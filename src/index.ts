import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
dotenv.config();

import announcementsRouter from "./routes/announcements";
import sermonsRouter from "./routes/sermons";
import hymnsRouter from "./routes/hymns";
import bibleReadingsRouter from "./routes/biblereadings";
import { sundayProgramRouter, youthRouter, mothersRouter, mensRouter, serviceBookRouter, offeringRouter } from "./routes/crud";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "St. James ACK Malaba API is running" });
});

app.use("/api/announcements", announcementsRouter);
app.use("/api/sermons", sermonsRouter);
app.use("/api/hymns", hymnsRouter);
app.use("/api/bible-readings", bibleReadingsRouter);
app.use("/api/sunday-program", sundayProgramRouter);
app.use("/api/youth", youthRouter);
app.use("/api/mothers-union", mothersRouter);
app.use("/api/mens-association", mensRouter);
app.use("/api/service-book", serviceBookRouter);
import authRouter from "./routes/auth";
app.use("/api/auth", authRouter);
app.use("/api/offering", offeringRouter);

app.listen(PORT, () => {
  console.log(`St. James ACK Malaba API running on port ${PORT}`);
});

export default app;
