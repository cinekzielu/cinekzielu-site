import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChartNoAxesColumn, ChevronDown } from 'lucide-react'
import { mountainStats, mountainYears, readMountainYear, mountainStatsHref } from '../data/mountainStats'
import { summitFiltersHref } from '../data/summits'
import { summitPageHref } from '../data/summitPages'
import { routeAtlasHref } from '../data/routeAtlas'
import { routeLink } from '../data/relatedRoutes'
import { tripRoutes } from '../data/tripRoutes'
import { MaterialIcon } from './MaterialIcon'
import '../mountainStats.css'

const number = (n, digits = 0) => n.toLocaleString('pl-PL', { maximumFractionDigits: digits })
const km = meters => number(meters / 1000, 1) + ' km'
const measures = [
  { id: 'summits', label: 'Różne szczyty', format: n => number(n) },
  { id: 'visits', label: 'Wejścia', format: n => number(n) },
  { id: 'distance', label: 'Dystans GPS', format: km },
  { id: 'ascent', label: 'Suma podejść', format: n => '≈ ' + number(n) + ' m' },
]
const conditions = [['lato', 'Letnie'], ['zima', 'Zimowe'], ['unknown', 'Bez określonego sezonu']]

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map(row => row.value))
  return <dl className="cz-ms-bars">
    {rows.map(({ label, value, text, selected }) => <div key={label} data-current={selected}>
      <dt>{label}</dt>
      <dd><span aria-hidden="true"><i style={{ width: value / max * 100 + '%' }} /></span>{text ?? value}</dd>
    </div>)}
  </dl>
}

function ByYear({ year }) {
  const [metric, setMetric] = useState(measures[2])
  return <div className="cz-ms-by-year">
    <div className="cz-ms-head"><h3>Rok po roku</h3>
      <select aria-label="Co porównać między latami" value={metric.id}
        onChange={event => setMetric(measures.find(item => item.id === event.target.value))}>
        {measures.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </div>
    <Bars rows={mountainYears.map(id => {
      const value = mountainStats[id][metric.id]
      return { label: id, value, text: metric.format(value), selected: id === year }
    })} />
    {metric.id === 'visits' && mountainStats.all.undated > 0 &&
      <a className="cz-ms-undated" href={summitFiltersHref({ year: 'unknown' }) + '#lista-szczytow'}>
        Bez ustalonego roku · {mountainStats.all.undated} <ArrowUpRight size={14} aria-hidden="true" />
      </a>}
  </div>
}

function SeasonChart({ data }) {
  let offset = 0
  return <div>
    <h3>Wejścia według sezonu</h3>
    <div className="cz-ms-conditions">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" strokeWidth="7" transform="rotate(-90 50 50)">
          {conditions.map(([key]) => {
            const size = data.seasons[key] * 100 / (data.visits || 1)
            const start = offset
            offset += size
            return size ? <circle key={key} className={'is-' + key} cx="50" cy="50" r="44" pathLength="100"
              stroke="currentColor" strokeDasharray={Math.max(0, size - (size === 100 ? 0 : .85)) + ' 100'} strokeDashoffset={-start} /> : null
          })}
        </g>
        <text x="50" y="58" textAnchor="middle">{data.visits}</text>
      </svg>
      <dl>{conditions.map(([key, label]) => <div key={key}>
        <dt><i className={'is-' + key} aria-hidden="true" />{label}</dt><dd>{data.seasons[key]}</dd>
      </div>)}</dl>
    </div>
  </div>
}

function Highlights({ data: { highest, longest, year } }) {
  return <div className="cz-ms-highlights">
    {highest && <a href={summitPageHref(highest.id, year) || summitFiltersHref({ query: highest.name, year }) + '#szczyt-' + highest.id}>
      <MaterialIcon name="summit" size={30} />
      <div><small>Najwyższy szczyt</small><span className="cz-heading">{highest.name}</span></div>
      <strong>{number(highest.altitude)} m</strong><ArrowUpRight aria-hidden="true" size={16} />
    </a>}
    {longest && <a href={routeLink(longest.id)}>
      <svg className="cz-ms-profile" viewBox="0 0 200 50" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {longest.profiles.map((points, i) => <polyline key={i} points={points} />)}
      </svg>
      <div><small>Najdłuższa trasa GPX</small><span className="cz-heading">{tripRoutes[longest.id].title}</span></div>
      <strong>{km(longest.distance)}</strong><ArrowUpRight aria-hidden="true" size={16} />
    </a>}
  </div>
}

export function MountainStats() {
  const panel = useRef(null)
  const [year, setYear] = useState('all')
  const data = mountainStats[year]
  useEffect(() => {
    let frame
    const sync = () => {
      const { hash, search } = window.location
      const open = hash === '#liczby'
      panel.current.open = open
      setYear(open ? readMountainYear(search) : 'all')
      cancelAnimationFrame(frame)
      if (open || hash === '#lista-szczytow') {
        frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' }))
      }
    }
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  const select = (value, open = true) => {
    setYear(value)
    window.history.replaceState(window.history.state, '', mountainStatsHref(window.location.search, value, open))
  }
  const toggle = event => {
    const open = event.currentTarget.open
    if (open === (window.location.hash === '#liczby')) return
    select(open ? year : 'all', open)
    if (open) panel.current.scrollIntoView({ behavior: 'instant' })
  }

  return <details className="cz-ms" id="liczby" ref={panel} onToggle={toggle}>
    <summary>
      <ChartNoAxesColumn size={21} aria-hidden="true" />
      <h2>Moje góry w liczbach</h2>
      <span>{mountainStats.all.visits} wejść · {km(mountainStats.all.distance)} z GPS</span>
      <ChevronDown size={18} aria-hidden="true" />
    </summary>
    <div className="cz-ms-body">
      <div className="cz-ms-year-picker" role="group" aria-label="Rok zestawienia">
        {['all', ...mountainYears].map(id => <button key={id} type="button" aria-pressed={year === id}
          onClick={() => select(id)}>{id === 'all' ? 'Całość' : id}</button>)}
      </div>
      <dl className="cz-ms-metrics" aria-live="polite" aria-atomic="true">
        {measures.map(metric => <div key={metric.id}><dt>{metric.label}</dt><dd>{metric.format(data[metric.id])}</dd></div>)}
      </dl>
      <div className="cz-ms-charts">
        <ByYear year={year} />
        <div><h3>Wysokość szczytów</h3>
          <Bars rows={data.heights.map(band => ({ label: band.label, value: band.count }))} />
        </div>
        <SeasonChart data={data} />
      </div>
      <Highlights data={data} />
      <div className="cz-ms-foot">
        <p>Powrót na ten sam szczyt to kolejne wejście. Kilometry i podejścia pochodzą z zapisanych tras, także z prób wejścia. Wielodniowe przejścia liczę raz.</p>
        <nav aria-label="Materiały z zestawienia">
          {data.summits > 0 && <a href={summitFiltersHref({ year }) + '#lista-szczytow'}>Szczyty · {data.summits} <ArrowUpRight size={14} aria-hidden="true" /></a>}
          {data.tracks > 0 && <a href={routeAtlasHref({ view: 'list', year })}>Trasy GPX · {data.tracks} <ArrowUpRight size={14} aria-hidden="true" /></a>}
        </nav>
      </div>
    </div>
  </details>
}
