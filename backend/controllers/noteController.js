const { validationResult } = require("express-validator");
const Note = require("../models/Note");
const logger = require("../utils/logger"); // Assume pino logger is exported from utils/logger.js

exports.createNote = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.error("Validation error creating note", errors.array());
      return res.status(400).json({ errors: errors.array() });
    }
    const { title, content } = req.body;
    const note = new Note({
      user: req.user.id,
      title,
      content,
    });
    await note.save();
    logger.info("Note created successfully");
    res.status(201).json(note);
  } catch (error) {
    logger.error("Error creating note", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id });
    logger.info("Fetched all notes for user");
    res.json(notes);
  } catch (error) {
    logger.error("Error fetching notes", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      logger.error("Note not found");
      return res.status(404).json({ message: "Note not found" });
    }
    logger.info("Fetched note by ID");
    res.json(note);
  } catch (error) {
    logger.error("Error fetching note by ID", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.error("Validation error updating note", errors.array());
      return res.status(400).json({ errors: errors.array() });
    }
    const { title, content } = req.body;
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { title, content },
      { new: true },
    );
    if (!note) {
      logger.error("Note not found for update");
      return res.status(404).json({ message: "Note not found" });
    }
    logger.info("Note updated successfully");
    res.json(note);
  } catch (error) {
    logger.error("Error updating note", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!note) {
      logger.error("Note not found for deletion");
      return res.status(404).json({ message: "Note not found" });
    }
    logger.info("Note deleted successfully");
    res.json({ message: "Note deleted" });
  } catch (error) {
    logger.error("Error deleting note", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.searchNotes = async (req, res) => {
  try {
    const { q } = req.query;
    let query = { user: req.user.id };

    if (q) {
      // If q looks like a MongoDB ObjectId, search by _id
      if (/^[0-9a-fA-F]{24}$/.test(q)) {
        query._id = q;
      } else {
        // Otherwise, search by title (case-insensitive)
        query.title = { $regex: q, $options: "i" };
      }
    }

    const notes = await Note.find(query);
    logger.info("Searched notes", { query: q, count: notes.length });
    res.json(notes);
  } catch (error) {
    logger.error("Error searching notes", error);
    res.status(500).json({ message: "Server error" });
  }
};
