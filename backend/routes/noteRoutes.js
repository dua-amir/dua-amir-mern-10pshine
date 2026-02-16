const express = require("express");
const { body } = require("express-validator");
const noteController = require("../controllers/noteController");
const auth = require("../middleware/auth");

const router = express.Router();

// All routes are protected by auth middleware
router.post(
  "/",
  auth,
  body("title").notEmpty().withMessage("Title is required"),
  noteController.createNote,
);

// Search notes by id or title
router.get("/search", auth, noteController.searchNotes);

router.get("/", auth, noteController.getAllNotes);

router.get("/:id", auth, noteController.getNoteById);

router.put(
  "/:id",
  auth,
  body("title").notEmpty().withMessage("Title is required"),
  noteController.updateNote,
);

router.delete("/:id", auth, noteController.deleteNote);

// Make sure to register this route in your main app file (e.g., app.js):
// app.use('/api/notes', require('./routes/noteRoutes'));

module.exports = router;
