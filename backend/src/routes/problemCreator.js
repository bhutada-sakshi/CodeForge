const express = require('express');
const problemRouter = express.Router();
const adminMiddleware = require('../middleware/adminMiddleware.js');
const {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem} = require('../controllers/userProblem');
const userMiddleware = require('../middleware/userMiddleware.js')
//const createProblem = require("../controllers/userProblem.js");



// only admin can do these
// creat
// update
// delete
problemRouter.post("/create",adminMiddleware, createProblem);
problemRouter.put("/update/:id",adminMiddleware, updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem);

// fetch
problemRouter.get("/problemById/:id",userMiddleware, getProblemById);
problemRouter.get("/getAllProblem",userMiddleware, getAllProblem);
//problemRouter.get("problemSolved/user",userMiddleware, solvedAllProblembyUser);

module.exports = problemRouter;


  