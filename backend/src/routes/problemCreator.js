const express = require('express');
const problemRouter = express.Router();
const adminMiddleware = require('../middleware/adminMiddleware');
const createProblem = require("../controllers/userProblem.js");



// only admin can do these
// creat
// update
// delete
problemRouter.post("/create",adminMiddleware, createProblem);
// problemRouter.get("/:id",updateProblem);
// problemRouter.delete("/:id",deleteProblem);

// // fetch
// problemRouter.get("/id",getProblemById);
// problemRouter.get("/",getAllproblem);
// problemRouter.get("/user",solvedAllProblembyUser);

module.exports = problemRouter;


