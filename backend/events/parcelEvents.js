const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// Export a single shared instance
module.exports = new ParcelEvents();
