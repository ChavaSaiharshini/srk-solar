const express = require('express');
const Consumer = require('../models/Consumer');
const auth = require('../middleware/auth');

const router = express.Router();

// Get consumers list for logged-in user (simple version: all)
router.get('/', auth, async (req, res) => {
  try {
    const consumers = await Consumer.find().sort({ createdAt: 1 });
    // Do NOT send mobile to agents
    const safe = consumers.map(c => ({
      _id: c._id,
      name: c.name,
      units: c.units,
      address: c.address,
      savedForLater: c.savedForLater,
      called: c.called
    }));
    res.json(safe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark consumer as "Save for later"
router.post('/save', auth, async (req, res) => {
  try {
    const { id } = req.body;
    const consumer = await Consumer.findByIdAndUpdate(
      id,
      { savedForLater: true },
      { new: true }
    );
    if (!consumer) return res.status(404).json({ error: 'Consumer not found' });
    res.json({ message: 'Saved for later', consumerId: consumer._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
