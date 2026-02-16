const express = require("express");
const { body, validationResult } = require("express-validator");
const router = express.Router();
const Note = require("../models/Note");
const auth = require("../middleware/auth");
const mongoose = require("mongoose");

// Log every request to this router
router.use((req, res, next) => {
  console.log(`[NOTES ROUTER] ${req.method} ${req.originalUrl}`);
  next();
});

// Test route (no auth)
router.get("/test", (req, res) => {
  res.json({ message: "Notes router is working!" });
});

// Whoami route (auth required)
router.get("/whoami", auth, (req, res) => {
  res.json({ user: req.user });
});

// Pin/Unpin a note
router.patch("/:id/pin", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const noteId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }
    const query = {
      _id: new mongoose.Types.ObjectId(noteId),
      user: new mongoose.Types.ObjectId(userId),
    };
    const note = await Note.findOneAndUpdate(
      query,
      { pinned: req.body.pinned },
      { new: true },
    );
    if (!note) {
      return res.status(404).json({ message: "Note not found", query });
    }
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Favorite/Unfavorite a note
router.patch("/:id/favorite", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const noteId = req.params.id;
    const query = {
      _id: new mongoose.Types.ObjectId(noteId),
      user: new mongoose.Types.ObjectId(userId),
    };
    const note = await Note.findOneAndUpdate(
      query,
      { favorite: req.body.favorite },
      { new: true },
    );
    if (!note) {
      return res.status(404).json({ message: "Note not found", query });
    }
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Create a note
router.post(
  "/",
  auth,
  body("title").notEmpty().withMessage("Title is required"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const { title, content } = req.body;
      const note = new Note({
        user: req.user.id,
        title,
        content,
      });
      await note.save();
      res.status(201).json(note);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get all notes for the authenticated user
router.get("/", auth, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Search notes by id or title
router.get("/search", auth, async (req, res) => {
  try {
    const { q } = req.query;
    let query = { user: req.user.id };
    if (q) {
      if (/^[0-9a-fA-F]{24}$/.test(q)) {
        query._id = q;
      } else {
        query.title = { $regex: q, $options: "i" };
      }
    }
    const notes = await Note.find(query);
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get a note by ID
router.get("/:id", auth, async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Update a note
router.put(
  "/:id",
  auth,
  body("title").notEmpty().withMessage("Title is required"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const { title, content } = req.body;
      const note = await Note.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id },
        { title, content },
        { new: true },
      );
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Delete a note
router.delete("/:id", auth, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.json({ message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Catch-all route for unmatched requests
router.use((req, res) => {
  console.log("Unmatched route in notes router:", req.method, req.originalUrl);
  res.status(404).json({ message: "Route not found in notes router" });
});

module.exports = router;
