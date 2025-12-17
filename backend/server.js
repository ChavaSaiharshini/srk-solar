const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/callcenter')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch((err) => console.log('❌ MongoDB Error:', err.message));

// Daily cleanup of old Excel files (older than 7 days)
cron.schedule('0 2 * * *', () => {
  const uploadsDir = './uploads';
  if (fs.existsSync(uploadsDir)) {
    fs.readdirSync(uploadsDir).forEach((file) => {
      const filePath = path.join(uploadsDir, file);
      const stats = fs.statSync(filePath);
      const age = Date.now() - stats.mtimeMs;
      if (age > 7 * 24 * 60 * 60 * 1000) {
        fs.unlinkSync(filePath);
        console.log('🗑️ Deleted old file:', file);
      }
    });
  }
});

// Temporary test route
app.get('/', (req, res) => {
  res.json({ message: 'SRK Solar backend running' });
});

// Auth routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/excel', require('./routes/excel'));
app.use('/api/consumers', require('./routes/consumers'));



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
