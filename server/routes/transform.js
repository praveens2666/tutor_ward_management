
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// GET /api/transform/list -> list available stylesheets (names)
router.get('/list', (req, res) => {
  try {
    const dir = path.join(__dirname, '..', 'xslt');
    if (!fs.existsSync(dir)) return res.json([]);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.xsl'))
      .map(f => f.replace(/\.xsl$/i, ''));
    res.json(files);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/transform/xsl/:name -> raw XSL content (text)
router.get('/xsl/:name', (req, res) => {
  try {
    const name = (req.params.name || '').replace(/[^a-z0-9_-]/gi, '');
    const xslPath = path.join(__dirname, '..', 'xslt', `${name}.xsl`);
    if (!fs.existsSync(xslPath)) return res.status(404).send('Not found');
    res.type('application/xml').send(fs.readFileSync(xslPath, 'utf8'));
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Note: server-side XSLT that requires native modules is not used here.
// The client (browser) can fetch the XSL and apply it using XSLTProcessor.

module.exports = router;
