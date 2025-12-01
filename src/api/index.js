// API route to serve the main HTML page
const express = require('express');
const path = require('path');
const router = express.Router();

// Serve the main page
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/index.html'));
});

// Serve static assets
router.use('/css', express.static(path.join(__dirname, '../views/css')));
router.use('/js', express.static(path.join(__dirname, '../views/js')));
router.use('/components', express.static(path.join(__dirname, '../views/components')));

module.exports = router;