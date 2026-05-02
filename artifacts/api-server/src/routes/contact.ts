import { Router } from "express";

const router = Router();

router.post("/contact", async (req, res) => {
  try {
    const { fullName, email, phone, eventType, eventDate, budgetRange, message } = req.body;

    if (!fullName || !email || !message) {
      return res.status(400).json({ error: "Full name, email, and message are required" });
    }

    req.log.info({ fullName, email, eventType, eventDate }, "Contact form submission received");

    res.json({ success: true, message: "Thank you! We will get back to you within 2 hours." });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
