import express from "express";
import MindMap from "../models/MindMap.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * SAVE MIND MAP
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, inputText, result } = req.body;

    const mindMap = new MindMap({
      userId: req.user.id,
      title,
      inputText,
      result
    });

    await mindMap.save();
    res.status(201).json(mindMap);
  } catch (err) {
    res.status(500).json({ message: "Failed to save mind map" });
  }
});

/**
 * GET USER MIND MAPS
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const maps = await MindMap.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(maps);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch mind maps" });
  }
});

export default router;
