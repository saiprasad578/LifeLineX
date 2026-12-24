const definitions = require("../config/moduleDefinitions");
const ModuleRecord = require("../models/ModuleRecord");
const { badRequest, validateModuleData } = require("../middleware/validation");

function listDefinitions(_req, res) {
  res.json(
    Object.entries(definitions).map(([key, value]) => ({
      key,
      label: value.label,
      fields: value.fields
    }))
  );
}

async function listRecords(req, res) {
  const { module } = req.params;
  const { page, limit } = req.pagination;
  const [items, total] = await Promise.all([
    ModuleRecord.find({ module })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("createdBy", "name email"),
    ModuleRecord.countDocuments({ module })
  ]);
  res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
}

async function createRecord(req, res) {
  const { module } = req.params;
  const data = { ...req.body };
  for (const [field, rules] of Object.entries(definitions[module].fields)) {
    if (data[field] === undefined && rules.default !== undefined) data[field] = rules.default;
    if (rules.type === "number" && data[field] !== undefined) data[field] = Number(data[field]);
  }
  const item = await ModuleRecord.create({ module, data, createdBy: req.user._id });
  res.status(201).json({ item });
}

async function getRecord(req, res) {
  const { module, id } = req.params;
  const item = await ModuleRecord.findOne({ _id: id, module }).populate(
    "createdBy",
    "name email"
  );
  if (!item) {
    const error = new Error("Record not found.");
    error.statusCode = 404;
    throw error;
  }
  res.json({ item });
}

async function updateRecord(req, res) {
  const { module, id } = req.params;
  const item = await ModuleRecord.findOne({ _id: id, module });
  if (!item) {
    const error = new Error("Record not found.");
    error.statusCode = 404;
    throw error;
  }

  const updated = { ...item.data, ...req.body };
  const validationIssue = validateModuleData(module, updated);
  if (validationIssue) throw badRequest(validationIssue);

  item.data = updated;
  item.updatedBy = req.user._id;
  await item.save();
  res.json({ item });
}

async function deleteRecord(req, res) {
  const { module, id } = req.params;
  const item = await ModuleRecord.findOneAndDelete({ _id: id, module });
  if (!item) {
    const error = new Error("Record not found.");
    error.statusCode = 404;
    throw error;
  }
  res.json({ message: "Record deleted." });
}

module.exports = {
  listDefinitions,
  listRecords,
  createRecord,
  getRecord,
  updateRecord,
  deleteRecord
};
