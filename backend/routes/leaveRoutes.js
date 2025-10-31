// backend/routes/leaveRoutes.js
const express = require("express");
const ctrl = require("../controllers/leaveController");
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const router = express.Router();

router.post("/", auth, role(["Employee", "HR", "Admin"]), ctrl.createLeave);
router.get("/", auth, ctrl.getAllLeaves);
router.get("/export", auth, role(["HR", "Admin"]), ctrl.exportLeaves);
router.put("/:id", auth, role(["HR", "Admin"]), ctrl.updateLeave);
router.put("/:id/edit", auth, role(["Employee", "HR", "Admin"]), ctrl.editLeave);
router.delete("/:id", auth, role(["HR", "Admin"]), ctrl.deleteLeave);

module.exports = router;
