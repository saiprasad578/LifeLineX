const express = require("express");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authRoutes = require("../src/routes/authRoutes");
const User = require("../src/models/User");

jest.mock("../src/models/User");
jest.mock("bcryptjs");

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

describe("Auth Routes", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key";
    jest.clearAllMocks();
  });

  describe("POST /api/auth/register", () => {
    it("returns 400 when required fields are missing", async () => {
      const res = await request(app).post("/api/auth/register").send({ email: "a@b.com" });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/required/i);
    });

    it("returns 400 when password is shorter than 10 characters", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Alex", email: "alex@example.com", password: "short" });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/10 characters/i);
    });

    it("returns 409 when email already exists", async () => {
      User.exists.mockResolvedValue(true);
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Alex", email: "alex@example.com", password: "longpassword123" });
      expect(res.status).toBe(409);
    });

    it("creates the first user as admin and returns a token", async () => {
      User.exists.mockResolvedValue(false);
      User.countDocuments.mockResolvedValue(0);
      bcrypt.hash.mockResolvedValue("hashed-password");
      User.create.mockResolvedValue({
        _id: "u1",
        name: "Alex",
        email: "alex@example.com",
        role: "admin"
      });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Alex", email: "alex@example.com", password: "longpassword123" });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.role).toBe("admin");
    });
  });

  describe("POST /api/auth/login", () => {
    it("returns 401 for invalid credentials", async () => {
      User.findOne.mockResolvedValue(null);
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "alex@example.com", password: "wrongpassword" });
      expect(res.status).toBe(401);
    });

    it("returns 200 and a JWT for valid credentials", async () => {
      User.findOne.mockResolvedValue({
        _id: "u1",
        name: "Alex",
        email: "alex@example.com",
        passwordHash: "hashed",
        role: "viewer"
      });
      bcrypt.compare.mockResolvedValue(true);

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "alex@example.com", password: "longpassword123" });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.email).toBe("alex@example.com");
    });
  });

  describe("GET /api/auth/me", () => {
    it("returns 401 without a token", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
    });

    it("returns the authenticated user with a valid token", async () => {
      const fakeUser = { _id: "u1", name: "Alex", email: "alex@example.com", role: "admin" };
      const token = jwt.sign({ sub: "u1" }, process.env.JWT_SECRET);
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(fakeUser) });

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe("alex@example.com");
    });
  });
});
