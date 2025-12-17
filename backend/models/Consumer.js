const mongoose = require('mongoose');


const consumerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    units: { type: Number, required: true },
    address: { type: String, required: true },
    mobile: { type: String, required: true }, // will NOT be shown to agents
    savedForLater: { type: Boolean, default: false },
    called: { type: Boolean, default: false },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Consumer', consumerSchema);
