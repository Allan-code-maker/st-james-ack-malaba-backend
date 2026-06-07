import { Router, Response } from "express";
import { db } from "../firebase";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
const COL = "sermons";

router.get("/", async (_req, res: Response) => {
  const snap = await db.collection(COL).orderBy("createdAt", "desc").get();
  res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

router.post("/", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { preacher, theme, date, scriptureRef, notes } = req.body;
  if (!preacher || !theme) return res.status(400).json({ error: "preacher and theme required" });
  const ref = await db.collection(COL).add({ preacher, theme, date, scriptureRef, notes, createdAt: Date.now() });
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
