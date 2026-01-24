const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const notesRouter = require("./routes/notes");
app.use("/api/notes", notesRouter);

app.listen(5000, () => console.log("Server running on port 5000"));
