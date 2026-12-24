const express = require("express");
const { requireAuth, allowRoles } = require("../middleware/auth");
const {
  validateModuleName,
  validateRecordId,
  validatePagination,
  validateModuleBody
} = require("../middleware/validation");
const asyncHandler = require("../middleware/asyncHandler");
const moduleController = require("../controllers/moduleController");

const router = express.Router();
router.use(requireAuth);

router.get("/", moduleController.listDefinitions);
router.get("/:module", validateModuleName, validatePagination, asyncHandler(moduleController.listRecords));
router.post("/:module", validateModuleName, validateModuleBody(), asyncHandler(moduleController.createRecord));
router.get("/:module/:id", validateModuleName, validateRecordId, asyncHandler(moduleController.getRecord));
router.patch(
  "/:module/:id",
  validateModuleName,
  validateRecordId,
  validateModuleBody({ partial: true }),
  asyncHandler(moduleController.updateRecord)
);
router.delete(
  "/:module/:id",
  allowRoles("admin", "operator"),
  validateModuleName,
  validateRecordId,
  asyncHandler(moduleController.deleteRecord)
);

module.exports = router;
