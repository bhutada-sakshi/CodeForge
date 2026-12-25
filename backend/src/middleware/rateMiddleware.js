const rateLimit = require('express-rate-limit');

const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,

    message: 'Too many requests. Please try again later.'
});

// Code Submission Limiter
const submissionLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 5,
    message: 'You can submit code only once every 10 minutes.'
});

module.exports = {generalLimiter,submissionLimiter};