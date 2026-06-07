import { Router, Response } from "express";
import { db } from "../firebase";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
const COL = "hymns";

router.get("/", async (_req, res: Response) => {
  const snap = await db.collection(COL).orderBy("number", "asc").get();
  res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

router.get("/search", async (req, res: Response) => {
  const q = (req.query.q as string || "").toLowerCase();
  const snap = await db.collection(COL).get();
  const results = snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as any))
    .filter((h) => h.title?.toLowerCase().includes(q) || h.lyrics?.toLowerCase().includes(q));
  res.json(results);
});

router.post("/", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { number, title, lyrics } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  const ref = await db.collection(COL).add({ number, title, lyrics, createdAt: Date.now() });
  const doc = await ref.get();
  res.status(201).json({ id: ref.id, ...doc.data() });
});

router.put("/:id", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  await db.collection(COL).doc(req.params.id as string).update(req.body);
  const doc = await db.collection(COL).doc(req.params.id as string).get();
  res.json({ id: doc.id, ...doc.data() });
});

router.delete("/:id", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  await db.collection(COL).doc(req.params.id as string).delete();
  res.json({ success: true });
});

export default router;
