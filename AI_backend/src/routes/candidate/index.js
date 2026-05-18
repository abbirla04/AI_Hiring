const express = require("express");

const candidateAuth = require("./auth");
const candidateJobs = require("./jobs");
const candidateApps = require("./applications");

const router = express.Router();

router.use("/candidate", candidateAuth);
router.use("/jobs", candidateJobs);
router.use("/application", candidateApps);

module.exports = router;
