const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateAuth,
  validateModuleData,
  validateModuleName,
  validateRecordId,
  validatePagination,
  validateModuleBody
} = require("../src/middleware/validation");
const { errorHandler } = require("../src/middleware/errorMiddleware");

function call(middleware, req) {
  let issue;
  let passed = false;
  middleware(req, {}, (error) => {
    issue = error;
    passed = !error;
  });
  return { issue, passed };
}

const goodRegister = {
  name: "Responder",
  email: "first@example.com",
  password: "longpassword123"
};

test("auth registration rejects missing, malformed, and short fields", () => {
  for (const body of [
    undefined,
    null,
    [],
    {},
    { ...goodRegister, name: "" },
    { ...goodRegister, name: 123 },
    { ...goodRegister, email: "not-an-email" },
    { ...goodRegister, password: "short" },
    { ...goodRegister, password: {} }
  ]) {
    const result = call(validateAuth("register"), { body });
    assert.equal(result.issue?.statusCode, 400);
    assert.ok(result.issue.message);
  }
  assert.equal(call(validateAuth("register"), { body: goodRegister }).passed, true);
});

test("auth login validates credentials without imposing registration password length", () => {
  assert.equal(call(validateAuth("login"), {
    body: { email: "test@example.com", password: "short" }
  }).passed, true);
  assert.equal(call(validateAuth("login"), {
    body: { email: "test@example.com" }
  }).issue.statusCode, 400);
  assert.equal(call(validateAuth("login"), { body: { password: "password" } }).issue.statusCode, 400);
});

const roadBlockage = {
  title: "Flooding",
  roadName: "Main Road",
  location: "Sector 2"
};

test("module validation requires the existing definition fields", () => {
  assert.equal(validateModuleData("roadBlockages", roadBlockage), null);
  assert.match(validateModuleData("roadBlockages", {}), /title is required/);
  assert.match(validateModuleData("roadBlockages", []), /body must be an object/);
  assert.match(validateModuleData("roadBlockages", { ...roadBlockage, severity: "urgent" }), /severity/);
  assert.match(validateModuleData("roadBlockages", { ...roadBlockage, title: 14 }), /title must be text/);
  assert.match(validateModuleData("notReal", roadBlockage), /Unknown module/);
});

test("module numeric, date and cross-field constraints produce 400 validation issues", () => {
  assert.match(validateModuleData("transportationRequests", {
    requester: "R", transportType: "bus", pickupLocation: "A",
    destination: "B", passengerCount: -2
  }), /non-negative/);
  assert.match(validateModuleData("shiftSchedules", {
    responderName: "R", role: "Operator", shiftStart: "2026-12-25T10:00:00Z",
    shiftEnd: "2026-12-25T09:00:00Z", location: "Station"
  }), /later than shift start/);
  assert.match(validateModuleData("shelterRegistrations", {
    shelterName: "Hall", location: "East", totalCapacity: 5,
    occupiedCapacity: 10, contactPerson: "R"
  }), /Occupied capacity/);
  assert.match(validateModuleData("notificationQuietHours", {
    userReference: "1", startTime: "25:00", endTime: "08:00", timezone: "UTC"
  }), /HH:mm/);
  assert.match(validateModuleData("incidentRelationships", {
    sourceIncident: "same", relatedIncident: "same", linkedBy: "R"
  }), /itself/);
});

test("partial changes validate supplied fields and merged record constraints", () => {
  assert.equal(validateModuleData("roadBlockages", { severity: "high" }, { partial: true }), null);
  assert.match(validateModuleData("roadBlockages", { severity: "bad" }, { partial: true }), /severity/);
  assert.match(validateModuleData("shiftSchedules", {
    responderName: "R", role: "Operator",
    shiftStart: "2026-12-25T10:00:00Z",
    shiftEnd: "2026-12-25T09:00:00Z", location: "Station"
  }), /later than shift start/);
  const req = { params: { module: "roadBlockages" }, body: {} };
  assert.equal(call(validateModuleBody({ partial: true }), req).issue.statusCode, 400);
  assert.equal(call(validateModuleBody({ partial: true }), {
    params: { module: "roadBlockages" }, body: { severity: "high" }
  }).passed, true);
});

test("unknown modules and invalid IDs have explicit status codes", () => {
  assert.equal(call(validateModuleName, {
    method: "POST", params: { module: "notReal" }
  }).issue.statusCode, 400);
  assert.equal(call(validateModuleName, {
    method: "GET", params: { module: "notReal" }
  }).issue.statusCode, 404);
  assert.equal(call(validateRecordId, { params: { id: "bad" } }).issue.statusCode, 400);
  assert.equal(call(validateRecordId, {
    params: { id: "507f1f77bcf86cd799439011" }
  }).passed, true);
});

test("pagination validates positive safe integers with bounded limit", () => {
  const req = { query: {} };
  assert.equal(call(validatePagination, req).passed, true);
  assert.deepEqual(req.pagination, { page: 1, limit: 20 });
  for (const query of [
    { page: "abc" }, { page: "0" }, { page: "1bad" },
    { limit: "101" }, { limit: "-1" }, { page: "999999999999999999999" }
  ]) {
    assert.equal(call(validatePagination, { query }).issue.statusCode, 400);
  }
  const custom = { query: { page: "3", limit: "50" } };
  assert.equal(call(validatePagination, custom).passed, true);
  assert.deepEqual(custom.pagination, { page: 3, limit: 50 });
});

test("central error handler returns safe JSON and correct status", () => {
  function respond(error) {
    let status;
    let response;
    errorHandler(error, {}, {
      status(value) { status = value; return this; },
      json(value) { response = value; return this; }
    }, () => {});
    return { status, response };
  }
  const invalid = new Error("Field is required.");
  invalid.statusCode = 400;
  assert.deepEqual(respond(invalid), {
    status: 400, response: { message: "Field is required." }
  });
  const duplicate = new Error("Duplicate");
  duplicate.code = 11000;
  assert.equal(respond(duplicate).status, 409);
  const failure = new Error("Internal database connection string");
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.deepEqual(respond(failure), {
      status: 500, response: { message: "An unexpected server error occurred." }
    });
  } finally {
    console.error = originalError;
  }
});
