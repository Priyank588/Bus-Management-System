const express = require("express");
const router = express.Router();
const issueController = require("../controllers/issueController");

// POST /api/issues - create a new issue report (student)
router.post("/", issueController.createIssue);

// GET /api/issues - fetch recent issues (admin)
router.get("/", issueController.getIssues);

module.exports = router;
