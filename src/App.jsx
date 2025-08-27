import React, { useState } from 'react'

const EXPERIENCE_OPTIONS = [
  { value: '', label: 'Any' },
  { value: '0-2', label: '0-2 yrs' },
  { value: '2-5', label: '2-5 yrs' },
  { value: '5+', label: '5+ yrs' }
]

const SALARY_OPTIONS = [
  { value: '', label: 'Any' },
  { value: '<5L', label: '< 5 LPA' },
  { value: '5-10L', label: '5 - 10 LPA' },
  { value: '10-20L', label: '10 - 20 LPA' },
  { value: '20L+', label: '> 20 LPA' }
]

const INDUSTRY_OPTIONS = [
  '', 'Software', 'Healthcare', 'Finance', 'Consulting', 'Education', 'Retail'
]

export default function App() {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const [experience, setExperience] = useState('')
  const [salary, setSalary] = useState('')
  const [industry, setIndustry] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [message, setMessage] = useState('')

  async function doSearch(e) {
    if (e) e.preventDefault()
    setLoading(true)
    setMessage('')
    setResults([])
    try {
      const params = new URLSearchParams()
      if (query) params.append('query', query)
      if (city) params.append('city', city)
      if (experience) params.append('experience', experience)
      if (salary) params.append('salary', salary)
      if (industry) params.append('industry', industry)

      const res = await fetch('/api/search?' + params.toString())
      if (!res.ok) {
        const txt = await res.text()
        setMessage('Server error: ' + txt)
        return
      }
      const j = await res.json()
      if (j.ok) setResults(j.results || [])
      else setMessage('No results')
    } catch (err) {
      console.error(err)
      setMessage('Network error (see console)')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="brand">
          <h1>Job Search</h1>
          <p className="tag">Real-time job search across public feeds & company pages</p>
        </div>

        <form className="search" onSubmit={doSearch}>
          <input className="big" placeholder="Skill, title, or company — e.g. Product Manager" value={query} onChange={e=>setQuery(e.target.value)} />
          <div className="filters">
            <input placeholder="City (optional)" value={city} onChange={e=>setCity(e.target.value)} />
            <select value={experience} onChange={e=>setExperience(e.target.value)}>
              {EXPERIENCE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select value={salary} onChange={e=>setSalary(e.target.value)}>
              {SALARY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select value={industry} onChange={e=>setIndustry(e.target.value)}>
              {INDUSTRY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt || 'Industry'}</option>)}
            </select>
            <button className="searchBtn" type="submit">{loading ? 'Searching...' : 'Search'}</button>
          </div>
        </form>

        <div className="suggest">
          <button onClick={() => { setQuery('marketing'); doSearch() }}>marketing</button>
          <button onClick={() => { setQuery('data scientist'); doSearch() }}>data scientist</button>
          <button onClick={() => { setQuery('product manager'); doSearch() }}>product manager</button>
        </div>
      </header>

      <main className="results">
        {message && <div className="msg">{message}</div>}
        <div className="meta">{results.length} results</div>
        <ul>
          {results.map((r, i) => (
            <li key={i} className="card">
              <a href={r.link || '#'} target="_blank" rel="noreferrer">
                <div className="cardTop">
                  <div className="title">{r.title}</div>
                  <div className="source">{r.source}</div>
                </div>
                <div className="sub">{r.company ? `${r.company}` : ''} {r.location ? ` · ${r.location}` : ''}</div>
                <div className="desc">{(r.description || r.summary || '').slice(0, 240)}</div>
              </a>
            </li>
          ))}
        </ul>
      </main>

      <footer className="foot">Built for quick testing — some sites require a headless browser to scrape reliably.</footer>
    </div>
  )
}
