// xeno-canto proxy. XENO_CANTO_KEY env var (free account key from xeno-canto.org).
// GET /api/xeno?sci=Cardinalis cardinalis -> {url, credit} best-rated recording
module.exports = async (req, res) => {
  const key = process.env.XENO_CANTO_KEY;
  if (!key) { res.setHeader('Cache-Control','no-store'); return res.status(200).json({ error: 'xeno_key_missing' }); }
  const sci = String((req.query || {}).sci || '').trim();
  if (!sci) return res.status(400).json({ error: 'sci required' });
  const parts = sci.split(/\s+/);
  const query = parts.length >= 2 ? `gen:${parts[0]} sp:${parts[1]}` : sci;
  try {
    const r = await fetch('https://xeno-canto.org/api/3/recordings?query=' +
      encodeURIComponent(query) + '&key=' + encodeURIComponent(key),
      { headers: { 'User-Agent': 'anas-birds/1.0 (personal)' } });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const j = await r.json();
    const recs = (j.recordings || []).filter(x => x.file);
    if (!recs.length) return res.status(200).json({ error: 'no_recording' });
    recs.sort((a, b) => String(a.q || 'E').localeCompare(String(b.q || 'E')));
    const rec = recs[0];
    const url = rec.file.startsWith('http') ? rec.file : 'https:' + rec.file;
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ url, credit: 'Recording: ' + (rec.rec || 'xeno-canto') + ' (xeno-canto.org)' });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'xeno unavailable' });
  }
};
