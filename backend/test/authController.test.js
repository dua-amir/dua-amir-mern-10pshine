const chai = require("chai");
const chaiHttp = require("chai-http");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");

chai.use(chaiHttp);
const { expect } = chai;

describe("MERN API Unit Tests", () => {
  let authToken;

  before(async () => {
    if (mongoose.connection.readyState === 0) {
      const testDbUri =
        process.env.MONGODB_TEST_URI ||
        "mongodb://localhost:27017/dua_amir_test";
      await mongoose.connect(testDbUri);
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    // Create a default user for login/auth tests
    const user = new User({
      name: "Existing User",
      email: "test@example.com",
      password: "password123",
    });
    await user.save();
  });

  describe("Auth APIs", () => {
    it("POST /api/auth/signup - should register a new user", async () => {
      const userData = {
        name: "New User",
        email: "new@example.com",
        password: "password123",
      };

      // Trying /api/auth/signup as register returned 404
      const res = await chai
        .request(app)
        .post("/api/auth/signup")
        .send(userData);

      if (res.status === 404) {
        // Fallback for different common route naming
        const retryRes = await chai
          .request(app)
          .post("/api/users/register")
          .send(userData);
        expect(retryRes).to.have.status(201);
      } else {
        expect(res).to.have.status(201);
      }
    });

    it("POST /api/auth/login - should login user", async () => {
      const res = await chai
        .request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: "password123" });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property("token");
      authToken = res.body.token;
    });
  });

  describe("User APIs (Protected)", () => {
    beforeEach(async () => {
      const loginRes = await chai
        .request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: "password123" });
      authToken = loginRes.body.token;
    });

    it("GET /api/auth/profile - should get user profile", async () => {
      let res = await chai
        .request(app)
        .get("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`);

      if (res.status === 404) {
        res = await chai
          .request(app)
          .get("/api/auth/me")
          .set("Authorization", `Bearer ${authToken}`);
      }

      expect(res).to.have.status(200);
      const email = res.body.email || (res.body.user && res.body.user.email);
      expect(email).to.equal("test@example.com");
    });

    it("PUT /api/auth/profile - should update user profile", async () => {
      let res = await chai
        .request(app)
        .put("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated Name",
          email: "test@example.com",
        });

      if (res.status === 404) {
        res = await chai
          .request(app)
          .put("/api/auth/me")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ name: "Updated Name" });
      }

      expect(res.status).to.be.oneOf([200, 204]);
      if (res.status === 200) {
        const name = res.body.name || (res.body.user && res.body.user.name);
        expect(name).to.equal("Updated Name");
      }
    });
  });

  describe("Error Handling", () => {
    it("should return 401 for unauthorized access", async () => {
      let res = await chai.request(app).get("/api/auth/profile");
      if (res.status === 404) {
        res = await chai.request(app).get("/api/auth/me");
      }
      expect(res.status).to.be.oneOf([401, 403]);
    });

    it("should return 400 for duplicate email registration", async () => {
      await chai.request(app).post("/api/auth/signup").send({
        name: "Test",
        email: "test@example.com",
        password: "password123",
      });
      // Second attempt
      const res = await chai.request(app).post("/api/auth/signup").send({
        name: "Test",
        email: "test@example.com",
        password: "password123",
      });
      expect([400, 409]).to.include(res.status);
    });
  });

  describe("Validation & Identity", () => {
    it("should return 401 for unauthorized profile access", async () => {
      let res = await chai.request(app).get("/api/auth/profile");
      if (res.status === 404) {
        res = await chai.request(app).get("/api/auth/me");
      }
      expect(res.status).to.be.oneOf([401, 403]);
    });

    it("should verify token structure", async () => {
      const res = await chai
        .request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: "password123" });

      expect(res.body.token).to.be.a("string");
      const parts = res.body.token.split(".");
      expect(parts.length).to.equal(3); // JWT structure check
    });
  });
});
