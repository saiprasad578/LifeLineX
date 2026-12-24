const jwt = require("jsonwebtoken");
const { requireAuth, allowRoles } = require("../src/middleware/auth");
const User = require("../src/models/User");

jest.mock("../src/models/User");

describe("Auth Middleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key";
    jest.clearAllMocks();
  });

  function mockRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  }

  describe("requireAuth", () => {
    it("returns 401 when Authorization header is missing", async () => {
      const req = { headers: {} };
      const res = mockRes();
      const next = jest.fn();

      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Authentication required." });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when token is invalid or expired", async () => {
      const req = { headers: { authorization: "Bearer invalid-token" } };
      const res = mockRes();
      const next = jest.fn();

      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid or expired session." });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when user no longer exists", async () => {
      const token = jwt.sign({ sub: "user123" }, process.env.JWT_SECRET);
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = mockRes();
      const next = jest.fn();

      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Account no longer exists." });
      expect(next).not.toHaveBeenCalled();
    });

    it("attaches req.user and calls next() for a valid token", async () => {
      const fakeUser = { _id: "user123", name: "Alex", role: "operator" };
      const token = jwt.sign({ sub: "user123" }, process.env.JWT_SECRET);
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(fakeUser) });

      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = mockRes();
      const next = jest.fn();

      await requireAuth(req, res, next);

      expect(req.user).toEqual(fakeUser);
      expect(next).toHaveBeenCalled();
    });
  });

  describe("allowRoles", () => {
    it("returns 403 when user role is not allowed", () => {
      const middleware = allowRoles("admin", "operator");
      const req = { user: { role: "viewer" } };
      const res = mockRes();
      const next = jest.fn();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    it("calls next() when user role is allowed", () => {
      const middleware = allowRoles("admin", "operator");
      const req = { user: { role: "admin" } };
      const res = mockRes();
      const next = jest.fn();

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });
});
