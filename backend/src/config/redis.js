const { RedisClient } = require("redis");
const { createClient } = require('redis');

const redisclient = createClient({
    username: 'default',
    password: process.env.REDIS_PS,
    socket: {
        host: 'raspberry-fleet-spice-61818.db.redis.io',
        port: 13665
    }
});

module.exports = redisclient; 