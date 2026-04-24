import express from "express";
import Lead from "../models/Lead.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = { user: req.user._id };

    if (status && status !== "All") {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ];
    }

    const leads = await Lead.find(query).sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not load leads." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, phone, email, company, source, status, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required." });
    }

    const lead = await Lead.create({
      user: req.user._id,
      name,
      phone,
      email,
      company,
      source,
      status,
      notes
    });

    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not create lead." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, user: req.user._id });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    const fields = ["name", "phone", "email", "company", "source", "status", "notes"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        lead[field] = req.body[field];
      }
    });

    const updatedLead = await lead.save();
    res.json(updatedLead);
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not update lead." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    res.json({ message: "Lead deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not delete lead." });
  }
});

export default router;
