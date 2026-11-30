const express = require("express");
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");

const router = express.Router();
const validStatuses = ["Pending", "In Progress", "Resolved"];
const validCategories = ["Classroom", "Laboratory", "Hostel", "Internet", "Library", "Washroom", "Transport", "Other"];

function validId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid complaint ID" });
  }
  next();
}

// GET /api/complaints?search=&status=&category=
router.get("/", async (req, res, next) => {
  try {
    const { search, status, category } = req.query;
    const filter = {};

    if (status && status !== "All") {
      if (!validStatuses.includes(status)) return res.status(400).json({ message: "Invalid status filter" });
      filter.status = status;
    }
    if (category && category !== "All") {
      if (!validCategories.includes(category)) return res.status(400).json({ message: "Invalid category filter" });
      filter.category = category;
    }
    if (search && String(search).trim()) {
      const term = String(search).trim();
      filter.$or = [
        { title: { $regex: term, $options: "i" } },
        { description: { $regex: term, $options: "i" } },
        { location: { $regex: term, $options: "i" } }
      ];
    }

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
});

// GET /api/complaints/:id
router.get("/:id", validId, async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.json(complaint);
  } catch (error) {
    next(error);
  }
});

// POST /api/complaints
router.post("/", async (req, res, next) => {
  try {
    const { title, description, category, location } = req.body;
    if (!title?.trim() || !description?.trim() || !category) {
      return res.status(400).json({ message: "Title, description, and category are required" });
    }
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: "Please select a valid category" });
    }
    const complaint = await Complaint.create({ title, description, category, location });
    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
});

// PUT /api/complaints/:id
router.put("/:id", validId, async (req, res, next) => {
  try {
    const { title, description, category, location, status } = req.body;
    if (title !== undefined && !String(title).trim()) return res.status(400).json({ message: "Title cannot be empty" });
    if (description !== undefined && !String(description).trim()) return res.status(400).json({ message: "Description cannot be empty" });
    if (category !== undefined && !validCategories.includes(category)) return res.status(400).json({ message: "Please select a valid category" });
    if (status !== undefined && !validStatuses.includes(status)) return res.status(400).json({ message: "Please select a valid status" });

    const updates = {};
    ["title", "description", "category", "location", "status"].forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const complaint = await Complaint.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.json(complaint);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/complaints/:id
router.delete("/:id", validId, async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.json({ message: "Complaint deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
