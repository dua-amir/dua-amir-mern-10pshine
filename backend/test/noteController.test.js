const chai = require("chai");
const chaiHttp = require("chai-http");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");
const Note = require("../models/Note");

chai.use(chaiHttp);
const { expect } = chai;

describe("MERN Supplemental API Tests", () => {
  let authToken;
  let testNoteId;

  before(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(
        process.env.MONGODB_TEST_URI ||
          "mongodb://localhost:27017/dua_amir_test",
      );
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Note.deleteMany({});
    const user = new User({
      name: "Note User",
      email: "note@example.com",
      password: "password123",
    });
    await user.save();
    const loginRes = await chai
      .request(app)
      .post("/api/auth/login")
      .send({ email: "note@example.com", password: "password123" });
    authToken = loginRes.body.token;
  });

  describe("Utility APIs", () => {
    it("GET /health - should return status OK", async () => {
      const res = await chai.request(app).get("/health");
      expect(res).to.have.status(200);
      expect(res.body.status).to.equal("OK");
    });

    it("GET / - should return welcome message", async () => {
      const res = await chai.request(app).get("/");
      expect(res).to.have.status(200);
    });
  });

  describe("Notes CRUD APIs", () => {
    it("POST /api/notes - should create a new note", async () => {
      const res = await chai
        .request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${authToken}`)
        .send({ title: "Test Note", content: "Test Content" });

      expect(res.status).to.be.oneOf([200, 201]);
      testNoteId = res.body._id || (res.body.note && res.body.note._id);
      expect(testNoteId).to.exist;
    });

    it("GET /api/notes - should fetch user notes", async () => {
      const res = await chai
        .request(app)
        .get("/api/notes")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res).to.have.status(200);
      expect(Array.isArray(res.body) || Array.isArray(res.body.notes)).to.be
        .true;
    });

    it("GET /api/notes/:id - should fetch a single note", async () => {
      const note = new Note({
        title: "Single Note",
        content: "Content",
        user: (await User.findOne())._id,
      });
      await note.save();

      const res = await chai
        .request(app)
        .get(`/api/notes/${note._id}`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(res).to.have.status(200);
      expect(res.body.title || (res.body.note && res.body.note.title)).to.equal(
        "Single Note",
      );
    });

    it("Security: should not allow accessing another user's note", async () => {
      const otherUser = new User({
        name: "Other",
        email: "other@example.com",
        password: "password123",
      });
      await otherUser.save();
      const otherNote = new Note({
        title: "Secret",
        content: "Secret",
        user: otherUser._id,
      });
      await otherNote.save();

      const res = await chai
        .request(app)
        .get(`/api/notes/${otherNote._id}`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).to.be.oneOf([401, 403, 404]);
    });

    it("PUT /api/notes/:id - should update a note", async () => {
      // Create a note first
      const note = new Note({
        title: "Initial",
        content: "Initial",
        user: (await User.findOne())._id,
      });
      await note.save();

      const res = await chai
        .request(app)
        .put(`/api/notes/${note._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ title: "Updated" });

      expect(res).to.have.status(200);
    });

    it("DELETE /api/notes/:id - should delete a note", async () => {
      const note = new Note({
        title: "Delete Me",
        content: "Content",
        user: (await User.findOne())._id,
      });
      await note.save();

      const res = await chai
        .request(app)
        .delete(`/api/notes/${note._id}`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).to.be.oneOf([200, 204]);
    });

    it("POST /api/notes - should fail without title", async () => {
      const res = await chai
        .request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${authToken}`)
        .send({ content: "Missing Title" });

      expect(res).to.have.status(400);
    });
  });

  // Global Summary Reporter for all tests
  after(function () {
    const root = this.test.parent;
    let total = 0,
      passed = 0,
      failed = 0;

    function countTests(suite) {
      suite.tests.forEach((t) => {
        total++;
        if (t.state === "passed") passed++;
        else if (t.state === "failed") failed++;
      });
      suite.suites.forEach(countTests);
    }

    // Walk up to the root to count everything
    let top = root;
    while (top.parent) top = top.parent;
    countTests(top);

    process.nextTick(() => {
      console.log("\n" + "----------------------------------------");
      console.log("       BACKEND UNIT TESTING REPORT       ");
      console.log("----------------------------------------");
      console.log(` TOTAL : ${total}`);
      console.log(` PASSED            : ${passed} ✅`);
      console.log(` FAILED            : ${failed} ❌`);
      console.log("----------------------------------------\n");
    });
  });
});
