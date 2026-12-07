import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  FiBarChart2,
  FiRepeat,
  FiChevronDown,
  FiArrowRight,
  FiArrowUpRight,
  FiCalendar,
  FiCheck,
} from 'react-icons/fi'
import './WalletManagementTwo.css'

const RANGE_OPTIONS = ['Last 6 Months', 'Last 3 Months', 'This Year']

const CHART_SERIES = {
  'Last 6 Months': [
    { label: 'Jun', value: 84000, formatted: '₹84,000' },
    { label: 'Jul', value: 118000, formatted: '₹1,18,000' },
    { label: 'Aug', value: 136000, formatted: '₹1,36,000' },
    { label: 'Sep', value: 129000, formatted: '₹1,29,000' },
    { label: 'Oct', value: 156000, formatted: '₹1,56,000' },
    { label: 'Nov', value: 185400, formatted: '₹1,85,400' },
  ],
  'Last 3 Months': [
    { label: 'Sep', value: 129000, formatted: '₹1,29,000' },
    { label: 'Oct', value: 156000, formatted: '₹1,56,000' },
    { label: 'Nov', value: 185400, formatted: '₹1,85,400' },
  ],
  'This Year': [
    { label: 'Jun', value: 84000, formatted: '₹84,000' },
    { label: 'Jul', value: 118000, formatted: '₹1,18,000' },
    { label: 'Aug', value: 136000, formatted: '₹1,36,000' },
    { label: 'Sep', value: 129000, formatted: '₹1,29,000' },
    { label: 'Oct', value: 156000, formatted: '₹1,56,000' },
    { label: 'Nov', value: 185400, formatted: '₹1,85,400' },
    { label: 'Dec', value: 194000, formatted: '₹1,94,000' },
  ],
}

const TRANSACTIONS = [
  {
    id: 1,
    restaurant: 'Spice Garden Restaurant',
    emoji: '🍛',
    type: 'Credit',
    amount: '+ ₹2,500',
    date: 'Dec 04, 2026',
    status: 'Success',
  },
  {
    id: 2,
    restaurant: 'The Food Court',
    emoji: '🍕',
    type: 'Debit',
    amount: '- ₹1,200',
    date: 'Dec 03, 2026',
    status: 'Pending',
  },
  {
    id: 3,
    restaurant: 'Cafe Dreamz',
    emoji: '☕',
    type: 'Credit',
    amount: '+ ₹4,800',
    date: 'Dec 02, 2026',
    status: 'Success',
  },
  {
    id: 4,
    restaurant: 'Royal Bakery',
    emoji: '🥐',
    type: 'Debit',
    amount: '- ₹450',
    date: 'Dec 01, 2026',
    status: 'Failed',
  },
  {
    id: 5,
    restaurant: 'Quick Bites',
    emoji: '🍔',
    type: 'Credit',
    amount: '+ ₹1,800',
    date: 'Nov 30, 2026',
    status: 'Success',
  },
]

const Y_TICKS = [
  { label: '200K', val: 200000 },
  { label: '150K', val: 150000 },
  { label: '100K', val: 100000 },
  { label: '50K', val: 50000 },
  { label: '0', val: 0 },
]

function buildSmoothPath(points) {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }
  return d
}

const WalletManagementTwo = ({ onViewAll }) => {
  const [range, setRange] = useState('Last 6 Months')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const series = CHART_SERIES[range] || CHART_SERIES['Last 6 Months']
  const [activeIndex, setActiveIndex] = useState(series.length - 1)
  const [showAllRows, setShowAllRows] = useState(false)

  const dropdownRef = useRef(null)
  const safeIndex = Math.min(activeIndex, series.length - 1)

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    const handleEscape = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const chartGeometry = useMemo(() => {
    const width = 440
    const height = 188
    const padLeft = 6
    const padRight = 14
    const padTop = 34
    const padBottom = 10
    const plotW = width - padLeft - padRight
    const plotH = height - padTop - padBottom
    const maxVal = 200000

    const points = series.map((item, idx) => {
      const x =
        series.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (series.length - 1)) * plotW
      const ratio = Math.max(0, Math.min(1, item.value / maxVal))
      const y = padTop + (1 - ratio) * plotH
      return { ...item, x, y }
    })

    const linePath = buildSmoothPath(points)
    const baselineY = padTop + plotH
    const areaPath = points.length
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${points[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
      : ''

    return { width, height, padTop, plotH, points, linePath, areaPath }
  }, [series])

  const activePoint =
    chartGeometry.points[safeIndex] ||
    chartGeometry.points[chartGeometry.points.length - 1]
  const visibleTransactions = showAllRows ? TRANSACTIONS : TRANSACTIONS.slice(0, 5)

  const handleSelectRange = (nextRange) => {
    setRange(nextRange)
    setDropdownOpen(false)
    const nextSeries = CHART_SERIES[nextRange] || CHART_SERIES['Last 6 Months']
    setActiveIndex(nextSeries.length - 1)
  }

  const handleViewAllClick = () => {
    if (typeof onViewAll === 'function') {
      onViewAll()
    } else {
      setShowAllRows((prev) => !prev)
    }
  }

  const tooltipLeftPct = activePoint
    ? Math.min(84, Math.max(16, (activePoint.x / chartGeometry.width) * 100))
    : 84
  const tooltipTopPct = activePoint
    ? Math.max(14, (activePoint.y / chartGeometry.height) * 100)
    : 18

  return (
    <section
      className="WalletManagementTwo"
      aria-label="Wallet overview and recent transactions"
    >
      <div className="WalletManagementTwo__grid">
        {/* ---------- LEFT: WALLET OVERVIEW CHART ---------- */}
        <article className="WalletManagementTwo__card WalletManagementTwo__overview">
          <header className="WalletManagementTwo__head">
            <div className="WalletManagementTwo__titleGroup">
              <span
                className="WalletManagementTwo__iconBox WalletManagementTwo__iconBox--orange"
                aria-hidden="true"
              >
                <FiBarChart2 />
              </span>
              <h3 className="WalletManagementTwo__title">Wallet Overview</h3>
            </div>

            {/* ---------- PREMIUM DROPDOWN ---------- */}
            <div
              className={`WalletManagementTwo__dropdown ${
                dropdownOpen ? 'is-open' : ''
              }`}
              ref={dropdownRef}
            >
              <button
                type="button"
                className="WalletManagementTwo__dropdownTrigger"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((prev) => !prev)}
              >
                <FiCalendar
                  className="WalletManagementTwo__dropdownCal"
                  aria-hidden="true"
                />
                <span className="WalletManagementTwo__dropdownValue">
                  {range}
                </span>
                <FiChevronDown
                  className="WalletManagementTwo__dropdownChevron"
                  aria-hidden="true"
                />
              </button>

              {dropdownOpen && (
                <ul
                  className="WalletManagementTwo__dropdownMenu"
                  role="listbox"
                  aria-label="Select overview time period"
                >
                  {RANGE_OPTIONS.map((option) => {
                    const isSelected = option === range
                    return (
                      <li key={option} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`WalletManagementTwo__dropdownOption ${
                            isSelected ? 'is-selected' : ''
                          }`}
                          onClick={() => handleSelectRange(option)}
                        >
                          <span>{option}</span>
                          {isSelected && (
                            <FiCheck
                              className="WalletManagementTwo__dropdownCheck"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </header>

          <div className="WalletManagementTwo__chartBody">
            <div className="WalletManagementTwo__yAxis" aria-hidden="true">
              {Y_TICKS.map((tick) => (
                <span key={tick.label} className="WalletManagementTwo__yLabel">
                  {tick.label}
                </span>
              ))}
            </div>

            <div className="WalletManagementTwo__plotArea">
              <div className="WalletManagementTwo__gridLines" aria-hidden="true">
                {Y_TICKS.map((tick) => (
                  <span key={tick.label} className="WalletManagementTwo__gridLine" />
                ))}
              </div>

              {activePoint && (
                <div
                  className="WalletManagementTwo__tooltip"
                  style={{
                    left: `${tooltipLeftPct}%`,
                    top: `${tooltipTopPct}%`,
                  }}
                >
                  <span>{activePoint.formatted}</span>
                </div>
              )}

              <svg
                className="WalletManagementTwo__svg"
                viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                preserveAspectRatio="none"
                role="img"
                aria-label={`Wallet balance trend for ${range}`}
              >
                <defs>
                  <linearGradient
                    id="WalletManagementTwo-areaGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#ff7a1a" stopOpacity="0.30" />
                    <stop offset="75%" stopColor="#ff9e44" stopOpacity="0.09" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {chartGeometry.areaPath && (
                  <path
                    d={chartGeometry.areaPath}
                    fill="url(#WalletManagementTwo-areaGrad)"
                  />
                )}

                {chartGeometry.linePath && (
                  <path
                    d={chartGeometry.linePath}
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                )}

                {chartGeometry.points.map((pt, idx) => {
                  const isSelected = idx === safeIndex
                  return (
                    <g key={pt.label}>
                      {isSelected && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="8.5"
                          fill="#f97316"
                          fillOpacity="0.22"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? '4.8' : '3.6'}
                        fill="#f97316"
                        stroke="#ffffff"
                        strokeWidth="1.6"
                      />
                    </g>
                  )
                })}
              </svg>

              <div className="WalletManagementTwo__hitLayer">
                {chartGeometry.points.map((pt, idx) => (
                  <button
                    key={pt.label}
                    type="button"
                    className={`WalletManagementTwo__hitZone ${
                      idx === safeIndex ? 'is-selected' : ''
                    }`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`${pt.label}: ${pt.formatted}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="WalletManagementTwo__xAxis">
            {series.map((pt, idx) => (
              <button
                key={pt.label}
                type="button"
                className={`WalletManagementTwo__xLabel ${
                  idx === safeIndex ? 'is-active' : ''
                }`}
                onClick={() => setActiveIndex(idx)}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </article>

        {/* ---------- RIGHT: RECENT TRANSACTIONS TABLE ---------- */}
        <article className="WalletManagementTwo__card WalletManagementTwo__transactions">
          <header className="WalletManagementTwo__head">
            <div className="WalletManagementTwo__titleGroup">
              <span
                className="WalletManagementTwo__iconBox WalletManagementTwo__iconBox--blue"
                aria-hidden="true"
              >
                <FiRepeat />
              </span>
              <h3 className="WalletManagementTwo__title">Recent Transactions</h3>
            </div>

            <button
              type="button"
              className="WalletManagementTwo__viewAllBtn"
              onClick={handleViewAllClick}
            >
              <span>{showAllRows ? 'Show Less' : 'View All'}</span>
              <FiArrowRight aria-hidden="true" />
            </button>
          </header>

          <div className="WalletManagementTwo__tableWrap">
            <table className="WalletManagementTwo__table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Restaurant</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleTransactions.map((tx) => {
                  const isCredit = tx.type === 'Credit'
                  const statusClass = tx.status.toLowerCase()
                  return (
                    <tr key={tx.id} className="WalletManagementTwo__row">
                      <td className="WalletManagementTwo__tdId">{tx.id}</td>
                      <td>
                        <div className="WalletManagementTwo__restaurant">
                          <span
                            className="WalletManagementTwo__thumb"
                            aria-hidden="true"
                          >
                            {tx.emoji}
                          </span>
                          <span className="WalletManagementTwo__restaurantName">
                            {tx.restaurant}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`WalletManagementTwo__typeBadge WalletManagementTwo__typeBadge--${tx.type.toLowerCase()}`}
                        >
                          <FiArrowUpRight aria-hidden="true" />
                          {tx.type}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`WalletManagementTwo__amount ${
                            isCredit
                              ? 'WalletManagementTwo__amount--credit'
                              : 'WalletManagementTwo__amount--debit'
                          }`}
                        >
                          {tx.amount}
                        </span>
                      </td>
                      <td className="WalletManagementTwo__tdDate">{tx.date}</td>
                      <td>
                        <span
                          className={`WalletManagementTwo__status WalletManagementTwo__status--${statusClass}`}
                        >
                          <span
                            className="WalletManagementTwo__statusDot"
                            aria-hidden="true"
                          />
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>
  )
}

export default WalletManagementTwo