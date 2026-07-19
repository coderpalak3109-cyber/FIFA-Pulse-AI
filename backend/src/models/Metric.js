const mongoose = require('mongoose');

const metricSchema = new mongoose.Schema({
  type: { type: String, enum: ['CROWD', 'ENERGY', 'TRANSPORT'], required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Metric', metricSchema);
