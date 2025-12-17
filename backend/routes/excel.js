const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const path = require('path');

const Consumer = require('../models/Consumer');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `consumers-${Date.now()}${ext}`);
  }
});

const upload = multer({ storage });

// Admin uploads Excel
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin only' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const workbook = XLSX.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    await Consumer.deleteMany({}); // clear previous day

    const docs = rows.map((row) => ({
      name: row.name || row.Name,
      units: row.units || row.Units,
      address: row.address || row.Address,
      mobile: row.mobile || row.Mobile
    }));

    await Consumer.insertMany(docs);

    res.json({ message: 'Consumers imported', count: docs.length });
  } catch (err) {
    console.error('excel upload error', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
