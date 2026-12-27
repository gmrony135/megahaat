// Serves the SPA shell for /product/<slug> with per-product Open Graph tags,
// so Facebook/Messenger/WhatsApp link previews show the product photo, name
// and price instead of the generic site preview (crawlers don't run JS).
const fs = require('fs');
const path = require('path');
const OG = require('./og-products.json');

const esc = (s) => String(s || '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

let shell = null;
function loadShell() {
  if (!shell) shell = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  return shell;
}

module.exports = (req, res) => {
  const slug = String((req.query && req.query.slug) || '');
  const p = OG[slug];
  let html = loadShell();
  if (p) {
    const url = 'https://www.megahaat.top/product/' + slug;
    const title = p.name + ' — ৳' + p.price + ' | MegaHaat';
    const desc = (p.description || p.name) + ' Cash on Delivery all over Bangladesh.';
    // Product images are WebP / SVG wrappers, which Facebook/WhatsApp
    // crawlers reject as og:image. Serve a JPEG conversion via wsrv.nl.
    const img = p.image
      ? 'https://wsrv.nl/?url=' + encodeURIComponent(p.image.replace(/^https?:\/\//, '')) + '&output=jpg&w=1200'
      : '';
    html = html
      .replace(/<title>[^<]*<\/title>/, '<title>' + esc(title) + '</title>')
      .replace(/(<link rel="canonical" id="mhCanonical" href=")[^"]*(")/, '$1' + url + '$2')
      .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + esc(title) + '$2')
      .replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + esc(desc) + '$2')
      .replace(/(<meta property="og:url" id="mhOgUrl" content=")[^"]*(")/, '$1' + url + '$2')
      .replace(/(<meta property="og:image" content=")[^"]*(")/, '$1' + esc(img) + '$2')
      .replace(/<meta property="og:image:width" content="1200">\n?/, '')
      .replace(/<meta property="og:image:height" content="630">\n?/, '')
      .replace(/(<meta property="og:type" content=")[^"]*(")/, '$1product$2')
      .replace(/(<meta name="twitter:title" content=")[^"]*(")/, '$1' + esc(title) + '$2')
      .replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + esc(desc) + '$2')
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, '$1' + esc(img) + '$2');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(html);
};
