import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/role", authenticate, (req: AuthRequest, res: Response) => {
  res.json({ isAdmin: req.isAdmin ?? false, uid: req.uid });
});

export default router;
