const express = require('express');
const submitRouter = express.Router();
const userMiddleware = require('../middleware/userMiddleware');
const {submitCode,runCode} = require('../controllers/userSubmission');
const { submissionLimiter } = require('../middleware/rateMiddleware');


submitRouter.post("/submit/:id", userMiddleware, submissionLimiter, submitCode);
submitRouter.post("/run/:id", userMiddleware, runCode);


module.exports = submitRouter;

