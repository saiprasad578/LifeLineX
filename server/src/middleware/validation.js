const definitions = require("../config/moduleDefinitions");

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isKnownModule(moduleName) {
  return Object.prototype.hasOwnProperty.call(definitions, moduleName);
}

function validateAuth(action) {
  return (req, _res, next) => {
    const body = req.body;
    if (!isObject(body)) return next(badRequest("Request body must be an object."));

    if (action === "register") {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return next(badRequest("Name is required."));
      }
      if (body.name.trim().length > 80) {
        return next(badRequest("Name must be at most 80 characters."));
      }
    }

    if (
      typeof body.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    ) {
      return next(badRequest("A valid email address is required."));
    }
    if (typeof body.password !== "string" || !body.password) {
      return next(badRequest("Password is required."));
    }
    if (action === "register" && body.password.length < 10) {
      return next(badRequest("Password must be at least 10 characters."));
    }
    next();
  };
}

function validateModuleData(moduleName, data, options = {}) {
  const definition = isKnownModule(moduleName) ? definitions[moduleName] : null;
  if (!definition) return "Unknown module.";
  if (!isObject(data)) return "Request body must be an object.";

  for (const [field, rules] of Object.entries(definition.fields)) {
    const value = data[field];
    if (!options.partial && rules.required &&
        (value === undefined || value === null ||
         (typeof value === "string" && !value.trim()))) {
      return field + " is required.";
    }
    if (value === undefined || value === null || value === "") continue;
    if (rules.type === "enum" && !rules.values.includes(value)) {
      return field + " must be one of: " + rules.values.join(", ") + ".";
    }
    if (rules.type === "number" &&
        ((typeof value !== "number" && (typeof value !== "string" || !value.trim())) ||
         !Number.isFinite(Number(value)) || Number(value) < 0)) {
      return field + " must be a non-negative number.";
    }
    if (rules.type === "date" &&
        (typeof value !== "string" || !value.trim() || Number.isNaN(Date.parse(value)))) {
      return field + " must be a valid date.";
    }
    if (rules.type === "string" && typeof value !== "string") {
      return field + " must be text.";
    }
  }

  const hasBoth = (first, second) =>
    data[first] !== undefined && data[second] !== undefined &&
    data[first] !== null && data[second] !== null;
  if (moduleName === "shiftSchedules" && hasBoth("shiftStart", "shiftEnd") &&
      Date.parse(data.shiftEnd) <= Date.parse(data.shiftStart)) {
    return "Shift end must be later than shift start.";
  }
  if (["responseFeedback", "responseFeedbackAnalysis"].includes(moduleName) &&
      data.rating !== undefined && (Number(data.rating) < 1 || Number(data.rating) > 5)) {
    return "Rating must be between 1 and 5.";
  }
  if (moduleName === "shelterRegistrations" &&
      hasBoth("occupiedCapacity", "totalCapacity") &&
      Number(data.occupiedCapacity) > Number(data.totalCapacity)) {
    return "Occupied capacity cannot exceed total capacity.";
  }
  if (moduleName === "incidentImportValidations" &&
      ["validRows", "rejectedRows", "totalRows"].every((field) => data[field] !== undefined) &&
      Number(data.validRows) + Number(data.rejectedRows) > Number(data.totalRows)) {
    return "Valid and rejected rows cannot exceed total rows.";
  }
  if (moduleName === "incidentRelationships" &&
      hasBoth("sourceIncident", "relatedIncident") &&
      data.sourceIncident === data.relatedIncident) {
    return "An incident cannot be related to itself.";
  }
  if (moduleName === "volunteerAttendanceRecords" &&
      hasBoth("checkInAt", "checkOutAt") && data.checkOutAt &&
      Date.parse(data.checkOutAt) < Date.parse(data.checkInAt)) {
    return "Check-out time cannot be earlier than check-in time.";
  }
  if (moduleName === "equipmentCheckouts" &&
      hasBoth("checkedOutAt", "expectedReturnAt") && data.expectedReturnAt &&
      Date.parse(data.expectedReturnAt) < Date.parse(data.checkedOutAt)) {
    return "Expected return time cannot be earlier than checkout time.";
  }
  if (moduleName === "notificationQuietHours") {
    for (const [field, label] of [["startTime", "Start"], ["endTime", "End"]]) {
      if (data[field] !== undefined &&
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(data[field])) {
        return label + " time must use HH:mm format.";
      }
    }
  }
  return null;
}

function validateModuleName(req, _res, next) {
  if (!isKnownModule(req.params.module)) {
    const error = new Error(req.method === "POST" ? "Unknown module." : "Module not found.");
    error.statusCode = req.method === "POST" ? 400 : 404;
    return next(error);
  }
  next();
}

function validateRecordId(req, _res, next) {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id || "")) {
    return next(badRequest("Invalid record ID."));
  }
  next();
}

function validatePagination(req, _res, next) {
  const parsePositive = (value, fallback) => {
    if (value === undefined) return fallback;
    if (typeof value !== "string" || !/^\d+$/.test(value)) return NaN;
    return Number(value);
  };
  const page = parsePositive(req.query.page, 1);
  const limit = parsePositive(req.query.limit, 20);
  if (!Number.isSafeInteger(page) || page < 1) {
    return next(badRequest("Page must be a positive integer."));
  }
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    return next(badRequest("Limit must be an integer between 1 and 100."));
  }
  if ((page - 1) * limit > Number.MAX_SAFE_INTEGER) {
    return next(badRequest("Page is too large."));
  }
  req.pagination = { page, limit };
  next();
}

function validateModuleBody(options = {}) {
  return (req, _res, next) => {
    if (options.partial && isObject(req.body) && Object.keys(req.body).length === 0) {
      return next(badRequest("At least one field is required."));
    }
    const message = validateModuleData(req.params.module, req.body, options);
    if (message) return next(badRequest(message));
    next();
  };
}

module.exports = {
  badRequest,
  validateAuth,
  validateModuleData,
  validateModuleName,
  validateRecordId,
  validatePagination,
  validateModuleBody
};
