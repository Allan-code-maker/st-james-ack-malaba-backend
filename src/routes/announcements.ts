import { Router, Response } from "express";
import { db } from "../firebase";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
const COL = "announcements";

router.get("/", async (_req, res: Response) => {
  const snap = await db.collection(COL).orderBy("createdAt", "desc").get();
  res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

router.post("/", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { title, body, pinned } = req.body;
  if (!title || !body) return res.status(400).json({ error: "title and body required" });
  const ref = await db.collection(COL).add({ title, body, pinned: pinned ?? false, createdAt: Date.now() });
  const doc = await ref.get();
  res.status(201).json({ id: ref.id, ...doc.data() });
});

router.put("/:id", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  await db.collection(COL).doc(id).update(req.body);
  const doc = await db.collection(COL).doc(id).get();
  res.json({ id: doc.id, ...doc.data() });
});

router.delete("/:id", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  await db.collection(COL).doc(id).delete();
  res.json({ success: true });
});

export default router;
