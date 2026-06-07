import { Router, Response } from "express";
import { db } from "../firebase";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
const COL = "bibleReadings";

router.get("/", async (_req, res: Response) => {
  const snap = await db.collection(COL).orderBy("createdAt", "desc").get();
  res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

router.post("/", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { reference, text } = req.body;
  if (!reference || !text) return res.status(400).json({ error: "reference and text required" });
  const ref = await db.collection(COL).add({ reference, text, isReadingOfDay: false, createdAt: Date.now() });
  const doc = await ref.get();
  res.status(201).json({ id: ref.id, ...doc.data() });
});

router.put("/:id/reading-of-day", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const snap = await db.collection(COL).where("isReadingOfDay", "==", true).get();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { isReadingOfDay: false }));
  batch.update(db.collection(COL).doc(req.params.id as string), { isReadingOfDay: true });
  await batch.commit();
  res.json({ success: true });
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
