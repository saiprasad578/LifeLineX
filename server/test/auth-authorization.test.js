const test = require("node:test");
const assert = require("node:assert/strict");
const { requireAuth, allowRoles } = require("../src/middleware/auth");

function run(middleware, req) {
  return new Promise((resolve) => {
    const res = {
      status(code) { this.code = code; return this; },
      json(body) { resolve({ code: this.code, body }); return this; }
    };
    middleware(req, res, () => resolve({ passed: true }));
  });
}

test("missing bearer token is rejected with 401", async () => {
  const result = await run(requireAuth, { headers: {} });
  assert.equal(result.code, 401);
  assert.equal(result.body.message, "Authentication required.");
});

test("delete authorization remains admin/operator only", async () => {
  for (const role of ["viewer", "responder"]) {
    const result = await run(allowRoles("admin", "operator"), { user: { role } });
    assert.equal(result.code, 403);
  }
  for (const role of ["admin", "operator"]) {
    assert.deepEqual(
      await run(allowRoles("admin", "operator"), { user: { role } }),
      { passed: true }
    );
  }
});
