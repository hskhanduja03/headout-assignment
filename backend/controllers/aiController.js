const express = require("express");
const router = express.Router();
const aiService = require("../services/aiService");

router.post("/caption", async (req, res, next) => {
  try {
    const { imageBase64, context } = req.body;
    const result = await aiService.generateCaptions({ imageBase64, context });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
