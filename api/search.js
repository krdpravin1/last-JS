const cheerio = require('cheerio')

const SOURCES = [
  { id: 'remoteok', type: 'rss', url: 'https://remoteok.com/remote-jobs.rss' },
  { id: 'weworkremotely', type: 'rss', url: 'https://weworkremotely.com/remote-jobs.rss' },
  { id: 'wellfound', type: 'rss', url: 'https://wellfound.com/feed' },
  // Add more RSS or company career pages here.
  { id: 'example', type: 'company', url: 'https://example.com/careers' }
]

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'JobSnoop/1.0 (+https://example.com)' } })
  if (!res.ok) throw new Error('Fetch failed ' + res.status)
  return await res.text()
}

async function fetchRSS(url) {
  const text = await fetchText(url)
  const $ = cheerio.load(text, { xmlMode: true })
  const items = []
  $('item').each((i, el) => {
    const title = $(el).find('title').text() || ''
    const link = $(el).find('link').text() || $(el).find('guid').text() || ''
    const description = $(el).find('description').text() || ''
    const company = $(el).find('company').text() || ''
    const location = $(el).find('location').text() || ''
    items.push({ title, link, description, company, location })
  })
  return items
}

async function heuristicSearch(url, qtext) {
  const text = await fetchText(url)
  const $ = cheerio.load(text)
  const out = []
  $('a').each((i, el) => {
    const txt = $(el).text().trim()
    const href = $(el).attr('href')
    if (!href) return
    const low = txt.toLowerCase()
    if (low.includes('job') || low.includes('career') || low.includes('opening') || (qtext && low.includes(qtext.toLowerCase()))) {
      try {
        out.push({ title: txt || href, link: new URL(href, url).href, description: '' })
      } catch (e) {
        out.push({ title: txt || href, link: href, description: '' })
      }
    }
  })
  return out.slice(0, 60)
}

module.exports = async (req, res) => {
  try {
    // support GET and POST (prefer GET for simple testing)
    const params = req.method === 'GET' ? req.query : (req.body || {})
    const query = (params.query || '').trim()
    const city = (params.city || '').trim()
    const experience = (params.experience || '').trim()
    const salary = (params.salary || '').trim()
    const industry = (params.industry || '').trim()

    let candidates = []

    // fetch all sources in parallel (settle individually)
    await Promise.all(SOURCES.map(async (src) => {
      try {
        if (src.type === 'rss') {
          const items = await fetchRSS(src.url)
          items.forEach(it => candidates.push({ ...it, source: src.id }))
        } else if (src.type === 'company') {
          const items = await heuristicSearch(src.url, query)
          items.forEach(it => candidates.push({ ...it, source: src.id }))
        }
      } catch (e) {
        console.error('source error', src.id, e.message)
      }
    }))

    // dedupe by link/title
    const seen = new Set()
    const dedup = []
    for (const c of candidates) {
      const key = (c.link || c.title || '').trim()
      if (!key) continue
      if (!seen.has(key)) {
        seen.add(key)
        dedup.push(c)
      }
    }

    // filter
    const filtered = dedup.filter(r => {
      if (query) {
        const hay = ((r.title||'') + ' ' + (r.description||'') + ' ' + (r.company||'')).toLowerCase()
        if (!hay.includes(query.toLowerCase())) return false
      }
      if (city) {
        const loc = (r.location || '').toLowerCase()
        if (!loc.includes(city.toLowerCase())) return false
      }
      if (industry) {
        const hay2 = ((r.title||'') + ' ' + (r.description||'') + ' ' + (r.company||'')).toLowerCase()
        if (!hay2.includes(industry.toLowerCase())) return false
      }
      // experience & salary filters are heuristic -- not enforced strictly
      return true
    })

    res.setHeader('Content-Type', 'application/json')
    res.status(200).send(JSON.stringify({ ok: true, results: filtered.slice(0, 200) }))
  } catch (err) {
    console.error(err)
    res.status(500).send('Internal server error: ' + (err.message || String(err)))
  }
}
