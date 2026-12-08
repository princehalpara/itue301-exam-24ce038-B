const NodeCache = require('node-cache');

// 60-second TTL for frequently read data like hubs
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
