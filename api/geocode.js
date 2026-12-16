// Enter-location geocoding via Nominatim (keyless).
module.exports = async (req, res) => {
  const q = ((req.query || {}).q || '').trim();
  if (q.length < 2) return res.status(400).json({ error: 'q required' });
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&q=' +
      encodeURIComponent(q), { headers: { 'User-Agent': 'anas-birds/1.0 (personal)' } });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const j = await r.json();
    const out = j.map(x => ({
      name: x.display_name.split(',').slice(0, 2).join(',').trim(),
      lat: parseFloat(x.lat), lon: parseFloat(x.lon)
    })).filter(x => isFinite(x.lat) && isFinite(x.lon));
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    return res.status(200).json(out);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'geocode unavailable' });
  }
};
