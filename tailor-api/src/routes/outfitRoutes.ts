import express from "express"
import { createOutfit, deleteOutfit, getOutfit, updateOutfit } from "../controllers/outfitController"
import { authMiddleware } from "../middleware/authMiddleware";
import { requireBoutique } from "../middleware/boutiqueMiddleware";

const router = express.Router()

router.post("/create",authMiddleware, requireBoutique, createOutfit);

router.get("/get", authMiddleware, requireBoutique, getOutfit);

router.delete("/:id", authMiddleware, requireBoutique, deleteOutfit);

router.patch("/:id", authMiddleware, requireBoutique, updateOutfit);

export default router
