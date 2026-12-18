// eBird proxy. EBIRD_API_KEY env var required for full data.
// GET /api/ebird?kind=recent|notable|hotspots|hotspotRecent&lat=&lng=&dist=&back=
module.exports = async (req, res) => {
  const key = process.env.EBIRD_API_KEY;
  if (!key) { res.setHeader('Cache-Control','no-store'); return res.status(200).json({ error: 'ebird_key_missing' }); }
  const q = req.query || {};
  const lat = parseFloat(q.lat), lng = parseFloat(q.lng);
  if (!isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: 'lat/lng required' });
  const dist = Math.min(50, Math.max(1, parseFloat(q.dist) || 25));
  const back = Math.min(30, Math.max(1, parseInt(q.back) || 14));
  const kind = q.kind || 'recent';
  let url;
  if (kind === 'notable') url = `https://api.ebird.org/v2/data/obs/geo/recent/notable?lat=${lat}&lng=${lng}&dist=${dist}&back=${back}&detail=simple&maxResults=10000`;
  else if (kind === 'hotspotRecent' && q.locId) url = `https://api.ebird.org/v2/data/obs/${encodeURIComponent(q.locId)}/recent?back=${back}&maxResults=10000`;
  else if (kind === 'hotspots') url = `https://api.ebird.org/v2/ref/hotspot/geo?lat=${lat}&lng=${lng}&dist=${dist}&fmt=json`;
  else url = `https://api.ebird.org/v2/data/obs/geo/recent?lat=${lat}&lng=${lng}&dist=${dist}&back=${back}&maxResults=10000`;
  try {
    const r = await fetch(url, { headers: { 'X-eBirdApiToken': key, 'User-Agent': 'anas-birds/1.0 (personal)' } });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const j = await r.json();
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return res.status(200).json(j);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'ebird unavailable' });
  }
};
