import { Router, Response } from "express";
import { db } from "../firebase";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth";

function crudRouter(collection: string, requiredFields: string[] = []) {
  const router = Router();
  router.get("/", async (_req, res: Response) => {
    const snap = await db.collection(collection).orderBy("createdAt", "asc").get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
  router.post("/", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
    for (const field of requiredFields) {
      if (!req.body[field]) return res.status(400).json({ error: `${field} is required` });
    }
    const ref = await db.collection(collection).add({ ...req.body, createdAt: Date.now() });
    const doc = await ref.get();
    res.status(201).json({ id: ref.id, ...doc.data() });
  });
  router.put("/:id", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
    await db.collection(collection).doc(req.params.id as string).update(req.body);
    const doc = await db.collection(collection).doc(req.params.id as string).get();
    res.json({ id: doc.id, ...doc.data() });
  });
  router.delete("/:id", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
    await db.collection(collection).doc(req.params.id as string).delete();
    res.json({ success: true });
  });
  return router;
}

export const sundayProgramRouter = crudRouter("sundayProgram", ["activity", "time"]);
export const youthRouter = crudRouter("youth", ["title", "category"]);
export const mothersRouter = crudRouter("mothersUnion", ["title", "category"]);
export const mensRouter = crudRouter("mensAssociation", ["title", "category"]);
export const serviceBookRouter = crudRouter("serviceBook", ["title", "content"]);

export const offeringRouter = Router();
offeringRouter.get("/", async (_req, res: Response) => {
  const doc = await db.collection("settings").doc("offering").get();
  res.json(doc.exists ? doc.data() : null);
});
offeringRouter.put("/", authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  await db.collection("settings").doc("offering").set(req.body, { merge: true });
  const doc = await db.collection("settings").doc("offering").get();
  res.json(doc.data());
});
