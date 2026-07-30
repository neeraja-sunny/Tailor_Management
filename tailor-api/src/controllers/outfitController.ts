import { Request, Response } from "express";
import Outfit from "../models/Outfit";
import Boutique from "../models/Boutique";

const STARTER_OUTFITS = [
  { name: "Shirt", image: "/outfits/shirtimage.jpg" },
  { name: "Pant", image: "/outfits/pantimage.jpg" },
  { name: "Kurtha", image: "/outfits/kurthaimage.jpg" },
  { name: "Blouse", image: "/outfits/blouseimage.jpg" },
  { name: "Churidar", image: "/outfits/churidharimage.webp" },
  { name: "Coat", image: "/outfits/coatimage.jpg" },
];


export const createOutfit = async (req: Request, res: Response) => {
  try {
    const { name, image } = req.body;

    const boutiqueId = (req as any).boutiqueId;
    if (!boutiqueId) {
      return res.status(400).json({ message: "Active boutique not found" });
    }

    const userId = (req as any).user.userId;

    if (!name) {
      return res.status(400).json({ message: "Outfit name is required" });
    }

    const outfit = await Outfit.create({
      name,
      image,
      boutique: boutiqueId,
      createdBy: userId,
      isDefault: false,
    });

    return res.status(201).json(outfit);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to create outfit" });
  }
};


export const getOutfit = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;

    const boutiqueId = (req as any).boutiqueId;
    if (!boutiqueId) {
      return res.status(400).json({ message: "Active boutique not found" });
    }

    const boutique = await Boutique.findById(boutiqueId);
    if (!boutique) return res.status(404).json({ message: "Boutique not found" });

    if (!boutique.outfitTemplatesInitialized) {
      await Outfit.insertMany(
        STARTER_OUTFITS.map((outfit) => ({
          ...outfit,
          boutique: boutiqueId,
          createdBy: userId,
          isDefault: false,
        }))
      );
      boutique.outfitTemplatesInitialized = true;
      await boutique.save();
    }

    const outfits = await Outfit.find({ boutique: boutiqueId }).sort({ createdAt: 1 });

    return res.status(200).json(outfits);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch outfits" });
  }
};

export const deleteOutfit = async (req: Request, res: Response) => {
  try {
    const boutiqueId = (req as any).boutiqueId;
    const userId = (req as any).user.userId;
    const { id } = req.params;

    const outfit = await Outfit.findOne({
      _id: id,
      boutique: boutiqueId,
      createdBy: userId,
    });

    if (!outfit) {
      return res.status(404).json({ message: "Outfit not found or cannot be deleted" });
    }

    await outfit.deleteOne();
    return res.json({ message: "Custom outfit deleted" });
  } catch {
    return res.status(500).json({ message: "Failed to delete outfit" });
  }
};

export const updateOutfit = async (req: Request, res: Response) => {
  try {
    const boutiqueId = (req as any).boutiqueId;
    const userId = (req as any).user.userId;
    const { id } = req.params;
    const outfit = await Outfit.findOne({ _id: id, boutique: boutiqueId, createdBy: userId });
    if (!outfit) return res.status(404).json({ message: "Outfit not found or cannot be edited" });

    if (typeof req.body.name === "string") {
      const name = req.body.name.trim();
      if (!name) return res.status(400).json({ message: "Outfit name is required" });
      outfit.name = name;
    }
    if (typeof req.body.image === "string") outfit.image = req.body.image;

    await outfit.save();
    return res.json(outfit);
  } catch {
    return res.status(500).json({ message: "Failed to update outfit" });
  }
};

