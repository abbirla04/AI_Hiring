const express = require("express");

const authRoutes = require("./auth");
const jobsRoutes = require("./jobs");
const applicationsRoutes = require("./applications");
const interviewSetsRoutes = require("./interviewSets");
const recruiterRoutes = require("./recruiter");
const searchRoutes = require("./search");
const hiringProjectsRoutes = require("./hiringProjects");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/jobs", jobsRoutes);
router.use("/applications", applicationsRoutes);
router.use("/interview-sets", interviewSetsRoutes);
router.use("/recruiter", recruiterRoutes);
router.use("/search", searchRoutes);
router.use("/hiring-projects", hiringProjectsRoutes);

module.exports = router;
