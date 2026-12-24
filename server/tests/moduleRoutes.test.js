const express = require("express");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const moduleRoutes = require("../src/routes/moduleRoutes");
const ModuleRecord = require("../src/models/ModuleRecord");
const User = require("../src/models/User");

jest.mock("../src/models/ModuleRecord");
jest.mock("../src/models/User");

const app = express();
app.use(express.json());
app.use("/api/modules", moduleRoutes);

describe("Module Routes", () => {
  const adminUser = { _id: new mongoose.Types.ObjectId().toString(), name: "Admin", role: "admin" };
  const viewerUser = { _id: new mongoose.Types.ObjectId().toString(), name: "Viewer", role: "viewer" };
  let adminToken;
  let viewerToken;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key";
    adminToken = jwt.sign({ sub: adminUser._id }, process.env.JWT_SECRET);
    viewerToken = jwt.sign({ sub: viewerUser._id }, process.env.JWT_SECRET);
    jest.clearAllMocks();
  });

  function mockUser(user) {
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });
  }

  it("returns 401 when no token is provided", async () => {
    const res = await request(app).get("/api/modules");
    expect(res.status).toBe(401);
  });

  it("GET /api/modules returns module definitions", async () => {
    mockUser(adminUser);
    const res = await request(app)
      .get("/api/modules")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((m) => m.key === "roadBlockages")).toBe(true);
  });

  it("GET /api/modules/:module returns 404 for unknown module", async () => {
    mockUser(adminUser);
    const res = await request(app)
      .get("/api/modules/unknownModule")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });

  it("POST /api/modules/:module returns 400 when required fields are missing", async () => {
    mockUser(adminUser);
    const res = await request(app)
      .post("/api/modules/roadBlockages")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Tree down" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/required/i);
  });

  it("POST /api/modules/:module creates a valid record", async () => {
    mockUser(adminUser);
    const payload = {
      title: "Tree down",
      roadName: "Main St",
      location: "Sector 4",
      severity: "high"
    };
    ModuleRecord.create.mockResolvedValue({ _id: "rec1", module: "roadBlockages", data: payload });

    const res = await request(app)
      .post("/api/modules/roadBlockages")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.item._id).toBe("rec1");
  });

  it("DELETE /api/modules/:module/:id returns 403 for viewer role", async () => {
    mockUser(viewerUser);
    const id = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/modules/roadBlockages/${id}`)
      .set("Authorization", `Bearer ${viewerToken}`);

    expect(res.status).toBe(403);
  });

  it("DELETE /api/modules/:module/:id deletes a record for admin role", async () => {
    mockUser(adminUser);
    const id = new mongoose.Types.ObjectId().toString();
    ModuleRecord.findOneAndDelete.mockResolvedValue({ _id: id });

    const res = await request(app)
      .delete(`/api/modules/roadBlockages/${id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Record deleted.");
  });
});
