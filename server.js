// ============================================================
//  ResumeNow — server.js
//
//  Express + Puppeteer PDF generation server.
//
//  POST /api/export-pdf
//    Body: { html: string, filename?: string }
//    Returns: application/pdf  (direct download)
//
//  The client sends the full rendered resume HTML.
//  Puppeteer spins up a headless Chromium, loads that HTML,
//  and prints a pixel-perfect A4 PDF with:
//    ✓ Selectable / copy-able text
//    ✓ Clickable hyperlinks
//    ✓ Exact color fidelity (background-color, gradients)
//    ✓ Crisp vector fonts at any zoom
//
//  Usage:
//    npm install
//    node server.js          # dev
//    NODE_ENV=production node server.js
// ============================================================

const express    = require('express');
const puppeteer  = require('puppeteer');
const path       = require('path');
const cors       = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '4mb' }));   // resume HTML can be large
app.use(express.static(path.join(__dirname, 'public'))); // serve frontend

// ── PDF endpoint ─────────────────────────────────────────────
app.post('/api/export-pdf', async (req, res) => {
  const { html, filename = 'resume' } = req.body;

  if (!html || typeof html !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "html" field in request body.' });
  }

  let browser;
  try {
    // Launch headless Chromium
    browser = await puppeteer.launch({
      headless: 'new',          // use new headless mode (Puppeteer ≥ 20)
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',  // needed on Linux servers / Docker
        '--disable-gpu',
        '--font-render-hinting=none',
      ],
    });

    const page = await browser.newPage();

    // Set the content — use waitUntil:'networkidle0' so Google Fonts load
    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });

    // Let web fonts settle (networkidle0 doesn't guarantee font render)
    await page.evaluateHandle('document.fonts.ready');

    // Generate PDF — A4, no margins (template already has its own padding)
    const pdfBuffer = await page.pdf({
      format:              'A4',
      printBackground:     true,   // render background colors/images
      margin:              { top: 0, right: 0, bottom: 0, left: 0 },
      preferCSSPageSize:   false,
      displayHeaderFooter: false,
      tagged:              true,   // accessibility / text-layer
    });

    await browser.close();

    // Stream the PDF back as a file download
    const safeFilename = filename
      .replace(/[^a-z0-9_\-]/gi, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'resume';

    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="${safeFilename}.pdf"`,
      'Content-Length':      pdfBuffer.length,
      'Cache-Control':       'no-cache',
    });

    return res.end(pdfBuffer);

  } catch (err) {
    if (browser) {
      try { await browser.close(); } catch (_) {}
    }
    console.error('[PDF export error]', err);
    return res.status(500).json({ error: 'PDF generation failed.', detail: err.message });
  }
});

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Catch-all: serve index.html for SPA ──────────────────────
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  ResumeNow server running at http://localhost:${PORT}`);
  console.log(`   POST /api/export-pdf  — PDF generation endpoint`);
  console.log(`   GET  /api/health      — health check`);
});