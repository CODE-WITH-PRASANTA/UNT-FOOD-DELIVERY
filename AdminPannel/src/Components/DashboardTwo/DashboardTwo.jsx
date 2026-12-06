import React, { useEffect, useRef, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { FiBarChart2, FiPieChart, FiChevronDown, FiPlus } from 'react-icons/fi'
import DashboardTwoLogo from '../../assets/footer.png'
import './DashboardTwo.css'

/* ---------------- DATA ---------------- */
const DashboardTwoSalesData = {
  '3 Months': [
    { month: 'Sep', sales: 84000 },
    { month: 'Oct', sales: 128000 },
    { month: 'Nov', sales: 138500 },
  ],
  '6 Months': [
    { month: 'Jun', sales: 40000 },
    { month: 'Jul', sales: 62000 },
    { month: 'Aug', sales: 88000 },
    { month: 'Sep', sales: 84000 },
    { month: 'Oct', sales: 128000 },
    { month: 'Nov', sales: 138500 },
  ],
  '12 Months': [
    { month: 'Dec', sales: 22000 },
    { month: 'Jan', sales: 31000 },
    { month: 'Feb', sales: 28000 },
    { month: 'Mar', sales: 45000 },
    { month: 'Apr', sales: 38000 },
    { month: 'May', sales: 52000 },
    { month: 'Jun', sales: 40000 },
    { month: 'Jul', sales: 62000 },
    { month: 'Aug', sales: 88000 },
    { month: 'Sep', sales: 84000 },
    { month: 'Oct', sales: 128000 },
    { month: 'Nov', sales: 138500 },
  ],
}

const DashboardTwoOrderData = [
  { name: 'Delivered', value: 118, color: '#1b3a8f' },
  { name: 'Processing', value: 42, color: '#ff7a1a' },
  { name: 'Shipped', value: 18, color: '#3b9cff' },
  { name: 'Cancelled', value: 8, color: '#ef476f' },
]

const DashboardTwoRanges = Object.keys(DashboardTwoSalesData)

/* ---------------- HELPERS ---------------- */
const DashboardTwoFormatRupee = (n) => `₹${n.toLocaleString('en-IN')}`

const DashboardTwoFormatAxis = (v) => {
  if (v === 0) return '0'
  if (v >= 100000) return `${v / 100000}L`
  return `${v / 1000}K`
}

/* Count-up for the donut total */
const DashboardTwoCounter = ({ end, duration = 1600 }) => {
  const [value, setValue] = useState(0)

  useEffect(() => {
    let frameId
    let start = null
    const tick = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      setValue(Math.floor((1 - Math.pow(1 - p, 3)) * end))
      if (p < 1) frameId = requestAnimationFrame(tick)
      else setValue(end)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [end, duration])

  return <>{value}</>
}

/* Tooltip shown when hovering the line chart */
const DashboardTwoTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="DashboardTwo__tooltip">
      <span className="DashboardTwo__tooltipLabel">{label}</span>
      <strong className="DashboardTwo__tooltipValue">
        {DashboardTwoFormatRupee(payload[0].value)}
      </strong>
    </div>
  )
}

/* Highlighted latest point with a value bubble */
const DashboardTwoMarker = ({ cx, cy, value }) => {
  if (cx == null || cy == null) return null
  const text = DashboardTwoFormatRupee(value)
  const width = 112
  return (
    <g>
      <rect
        x={cx - width + 18}
        y={cy - 52}
        width={width}
        height={34}
        rx={10}
        fill="#0f2a6b"
      />
      <text
        x={cx - width / 2 + 18}
        y={cy - 30}
        textAnchor="middle"
        fill="#ffffff"
        fontSize="14"
        fontWeight="700"
      >
        {text}
      </text>
      <circle cx={cx} cy={cy} r={9} fill="#ffd9b8" opacity={0.7} />
      <circle cx={cx} cy={cy} r={5.5} fill="#ff7a1a" stroke="#ffffff" strokeWidth={2} />
    </g>
  )
}

/* ---------------- COMPONENT ---------------- */
const DashboardTwo = () => {
  const [range, setRange] = useState('6 Months')
  const [open, setOpen] = useState(false)
  const dropRef = useRef(null)

  const data = DashboardTwoSalesData[range]
  const last = data[data.length - 1]
  const total = DashboardTwoOrderData.reduce((sum, i) => sum + i.value, 0)

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <section className="DashboardTwo">
      <div className="DashboardTwo__grid">
        {/* ---------- SALES OVERVIEW ---------- */}
        <article className="DashboardTwo__card DashboardTwo__sales">
          <header className="DashboardTwo__header">
            <div className="DashboardTwo__headLeft">
              <span className="DashboardTwo__iconBox DashboardTwo__iconBox--orange">
                <FiBarChart2 />
              </span>
              <h3 className="DashboardTwo__title">Sales Overview</h3>
            </div>

            <div className="DashboardTwo__dropdown" ref={dropRef}>
              <button
                type="button"
                className="DashboardTwo__dropBtn"
                onClick={() => setOpen((o) => !o)}
              >
                Last {range}
                <FiChevronDown
                  className={`DashboardTwo__dropIcon ${open ? 'DashboardTwo__dropIcon--open' : ''}`}
                />
              </button>

              {open && (
                <ul className="DashboardTwo__dropMenu">
                  {DashboardTwoRanges.map((r) => (
                    <li key={r}>
                      <button
                        type="button"
                        className={`DashboardTwo__dropItem ${r === range ? 'DashboardTwo__dropItem--active' : ''}`}
                        onClick={() => {
                          setRange(r)
                          setOpen(false)
                        }}
                      >
                        Last {r}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </header>

          <div className="DashboardTwo__chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 40, right: 22, left: -8, bottom: 0 }}
                key={range}
              >
                <defs>
                  <linearGradient id="DashboardTwoAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff7a1a" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#ff7a1a" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="4 6"
                  vertical={false}
                  stroke="#dde4f5"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5b6a95', fontSize: 13 }}
                  dy={8}
                />
                <YAxis
                  domain={[0, 200000]}
                  ticks={[0, 50000, 100000, 150000, 200000]}
                  tickFormatter={DashboardTwoFormatAxis}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5b6a95', fontSize: 13 }}
                  width={52}
                />
                <Tooltip
                  content={<DashboardTwoTooltip />}
                  cursor={{ stroke: '#ff7a1a', strokeDasharray: '4 4', strokeOpacity: 0.5 }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#ff7a1a"
                  strokeWidth={3}
                  fill="url(#DashboardTwoAreaFill)"
                  animationDuration={1500}
                  activeDot={{ r: 6, fill: '#ffffff', stroke: '#ff7a1a', strokeWidth: 3 }}
                />
                <ReferenceLine
                  x={last.month}
                  stroke="#ff7a1a"
                  strokeDasharray="3 4"
                  strokeOpacity={0.6}
                />
                <ReferenceDot
                  x={last.month}
                  y={last.sales}
                  shape={<DashboardTwoMarker value={last.sales} />}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* ---------- ORDER STATUS ---------- */}
        <article className="DashboardTwo__card DashboardTwo__status">
          <header className="DashboardTwo__header">
            <div className="DashboardTwo__headLeft">
              <span className="DashboardTwo__iconBox DashboardTwo__iconBox--navy">
                <FiPieChart />
              </span>
              <h3 className="DashboardTwo__title">Order Status</h3>
            </div>
          </header>

          <div className="DashboardTwo__donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DashboardTwoOrderData}
                  dataKey="value"
                  innerRadius="68%"
                  outerRadius="100%"
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2}
                  stroke="none"
                  animationDuration={1500}
                >
                  {DashboardTwoOrderData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="DashboardTwo__donutCenter">
              <strong className="DashboardTwo__donutTotal">
                <DashboardTwoCounter end={total} />
              </strong>
              <span className="DashboardTwo__donutText">Total</span>
            </div>
          </div>

          <ul className="DashboardTwo__legend">
            {DashboardTwoOrderData.map((item) => (
              <li key={item.name} className="DashboardTwo__legendItem">
                <span className="DashboardTwo__legendLeft">
                  <i
                    className="DashboardTwo__legendDot"
                    style={{ background: item.color }}
                  />
                  {item.name}
                </span>
                <strong className="DashboardTwo__legendValue">{item.value}</strong>
              </li>
            ))}
          </ul>
        </article>

        {/* ---------- PROMO BANNER ---------- */}
        <article className="DashboardTwo__card DashboardTwo__promo">
          <img
            src={DashboardTwoLogo}
            alt="UNT logo"
            className="DashboardTwo__promoImage"
          />
          <div className="DashboardTwo__promoOverlay" />

          <div className="DashboardTwo__promoContent">
            <h2 className="DashboardTwo__promoTitle">
              Bring Home
              <span className="DashboardTwo__promoTitleAccent">Delicious Moments</span>
            </h2>

            <div className="DashboardTwo__promoDivider">
              <span />
              <i />
              <span />
            </div>

            <p className="DashboardTwo__promoText">
              Manage your restaurants
              <br />
              and orders with ease
            </p>

            <button type="button" className="DashboardTwo__promoBtn">
              Add Restaurant
              <FiPlus />
            </button>
          </div>

          <p className="DashboardTwo__promoBrand">
            <span>UNT</span>
            <em>Delivering Deliciousness</em>
          </p>
        </article>
      </div>
    </section>
  )
}

export default DashboardTwo