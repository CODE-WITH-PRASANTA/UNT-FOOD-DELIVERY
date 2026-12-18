import React, { useEffect, useRef, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  FiBarChart2,
  FiPieChart,
  FiChevronDown,
  FiArrowUp,
  FiShoppingCart,
} from 'react-icons/fi'
import { FaRupeeSign, FaWallet } from 'react-icons/fa'
import './DashboardTwo.css'

/* ---------------- DATA ---------------- */
const DashboardTwoSalesData = {
  '3 Months': [
    { month: 'Sep', sales: 185000 },
    { month: 'Oct', sales: 268000 },
    { month: 'Nov', sales: 312000 },
  ],
  '6 Months': [
    { month: 'Jun', sales: 68000 },
    { month: 'Jul', sales: 128000 },
    { month: 'Aug', sales: 192000 },
    { month: 'Sep', sales: 180000 },
    { month: 'Oct', sales: 268000 },
    { month: 'Nov', sales: 312000 },
  ],
  '12 Months': [
    { month: 'Dec', sales: 42000 },
    { month: 'Jan', sales: 58000 },
    { month: 'Feb', sales: 51000 },
    { month: 'Mar', sales: 89000 },
    { month: 'Apr', sales: 76000 },
    { month: 'May', sales: 105000 },
    { month: 'Jun', sales: 68000 },
    { month: 'Jul', sales: 128000 },
    { month: 'Aug', sales: 192000 },
    { month: 'Sep', sales: 180000 },
    { month: 'Oct', sales: 268000 },
    { month: 'Nov', sales: 312000 },
  ],
}

const DashboardTwoOrderData = [
  {
    name: 'Delivered',
    value: 645,
    percent: '52%',
    color: '#1d4ed8',
    rowBg: '#fff7ed',
  },
  {
    name: 'Processing',
    value: 342,
    percent: '27%',
    color: '#ff8a14',
    rowBg: '#fff2e2',
  },
  {
    name: 'Shipped',
    value: 186,
    percent: '15%',
    color: '#22a052',
    rowBg: '#fff8ef',
  },
  {
    name: 'Cancelled',
    value: 72,
    percent: '6%',
    color: '#a826c7',
    rowBg: '#fff3e4',
  },
]

const DashboardTwoRanges = Object.keys(DashboardTwoSalesData)

/* ---------------- HELPERS ---------------- */
const DashboardTwoFormatRupee = (n) => `₹${n.toLocaleString('en-IN')}`

const DashboardTwoFormatAxis = (v) => {
  if (v === 0) return '0'
  return `${v / 100000}L`
}

/* Count-up animation for numbers */
const DashboardTwoCounter = ({ end, duration = 1600, prefix = '' }) => {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const reduceMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) {
      setValue(end)
      return
    }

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

  return (
    <>
      {prefix}
      {value.toLocaleString('en-IN')}
    </>
  )
}

/* Tooltip shown when hovering the area chart */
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

/* Pill callout badge above the latest data point */
const DashboardTwoMarker = ({ cx, cy, value }) => {
  if (cx == null || cy == null) return null
  const text = DashboardTwoFormatRupee(value)
  const width = 104
  const height = 32
  const rectX = cx - width + 14
  const rectY = cy - height - 14

  return (
    <g>
      <rect
        x={rectX}
        y={rectY}
        width={width}
        height={height}
        rx={9}
        fill="#d95f08"
      />
      <polygon
        points={`${cx - 5},${rectY + height} ${cx + 5},${rectY + height} ${cx},${rectY + height + 6}`}
        fill="#d95f08"
      />
      <text
        x={rectX + width / 2}
        y={rectY + 21}
        textAnchor="middle"
        fill="#ffffff"
        fontSize="13.5"
        fontWeight="700"
      >
        {text}
      </text>
      <circle
        cx={cx}
        cy={cy}
        r={5.5}
        fill="#ff8414"
        stroke="#ffffff"
        strokeWidth={2}
      />
    </g>
  )
}

/* Decorative rising bars + curved arrow inside Revenue Summary */
const DashboardTwoGrowthGraphic = () => (
  <svg
    className="DashboardTwo__growthGraphic"
    viewBox="0 0 110 74"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="DashboardTwoBarGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e59a4c" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#f6d5b0" stopOpacity="0.45" />
      </linearGradient>
    </defs>
    <rect x="6" y="54" width="14" height="16" rx="2.5" fill="url(#DashboardTwoBarGrad)" />
    <rect x="27" y="45" width="14" height="25" rx="2.5" fill="url(#DashboardTwoBarGrad)" />
    <rect x="48" y="36" width="14" height="34" rx="2.5" fill="url(#DashboardTwoBarGrad)" />
    <rect x="69" y="25" width="14" height="45" rx="2.5" fill="url(#DashboardTwoBarGrad)" />
    <rect x="90" y="15" width="14" height="55" rx="2.5" fill="url(#DashboardTwoBarGrad)" />
    <path
      d="M8 44 Q 54 34, 96 6"
      stroke="#e6a45c"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M86 5 L98 5 L95 16"
      stroke="#e6a45c"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/* ---------------- COMPONENT ---------------- */
const DashboardTwo = ({
  salesData,
  orderBreakdown,
  totalRevenue = 0,
  avgOrderValue = 0,
  totalOrdersCount = 0,
  revenueBadgeText = 'Live from paid & active orders',
}) => {
  const [range, setRange] = useState('6 Months')
  const [open, setOpen] = useState(false)
  const dropRef = useRef(null)

  const resolvedSales = salesData || { '3 Months': [], '6 Months': [], '12 Months': [] }
  const data = resolvedSales[range] || []
  const last = data.length > 0 ? data[data.length - 1] : null
  const orderList = Array.isArray(orderBreakdown) ? orderBreakdown : []
  const total = orderList.reduce((sum, i) => sum + Number(i.value || 0), 0)
  const pieData =
    total > 0 ? orderList : [{ name: 'No Orders', value: 1, color: '#e2e8f0', percent: '0%', rowBg: '#f8fafc' }]

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [])

  return (
    <section className="DashboardTwo">
      <div className="DashboardTwo__grid">
        {/* ---------- 1. SALES ANALYTICS ---------- */}
        <article className="DashboardTwo__card DashboardTwo__sales">
          <header className="DashboardTwo__header">
            <div className="DashboardTwo__headLeft">
              <span className="DashboardTwo__headIcon">
                <FiBarChart2 />
              </span>
              <h3 className="DashboardTwo__title">Sales Analytics</h3>
            </div>

            <div className="DashboardTwo__dropdown" ref={dropRef}>
              <button
                type="button"
                className="DashboardTwo__dropBtn"
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => setOpen((o) => !o)}
              >
                <span>Last {range}</span>
                <FiChevronDown
                  className={`DashboardTwo__dropIcon ${
                    open ? 'DashboardTwo__dropIcon--open' : ''
                  }`}
                />
              </button>

              {open && (
                <ul className="DashboardTwo__dropMenu" role="listbox">
                  {DashboardTwoRanges.map((r) => (
                    <li key={r} role="option" aria-selected={r === range}>
                      <button
                        type="button"
                        className={`DashboardTwo__dropItem ${
                          r === range ? 'DashboardTwo__dropItem--active' : ''
                        }`}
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

          <div className="DashboardTwo__body DashboardTwo__salesBody">
            <div className="DashboardTwo__chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data}
                  margin={{ top: 44, right: 22, left: -12, bottom: 2 }}
                  key={range}
                >
                  <defs>
                    <linearGradient
                      id="DashboardTwoAreaFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#ff8a1f" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#ff8a1f" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 4"
                    vertical={false}
                    stroke="#f5e7d8"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#334155', fontSize: 13, fontWeight: 600 }}
                    dy={8}
                  />
                  <YAxis
                    domain={[0, 'auto']}
                    tickFormatter={DashboardTwoFormatAxis}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#334155', fontSize: 13, fontWeight: 600 }}
                    width={52}
                  />
                  <Tooltip
                    content={<DashboardTwoTooltip />}
                    cursor={{
                      stroke: '#ff8414',
                      strokeDasharray: '4 4',
                      strokeOpacity: 0.45,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#ff8414"
                    strokeWidth={3}
                    fill="url(#DashboardTwoAreaFill)"
                    animationDuration={1400}
                    dot={{
                      r: 4.5,
                      fill: '#ff8414',
                      stroke: '#ffffff',
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6,
                      fill: '#ffffff',
                      stroke: '#ff8414',
                      strokeWidth: 3,
                    }}
                  />
                  {last && (
                    <ReferenceDot
                      x={last.month}
                      y={last.sales}
                      shape={<DashboardTwoMarker value={last.sales} />}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </article>

        {/* ---------- 2. ORDER STATUS ---------- */}
        <article className="DashboardTwo__card DashboardTwo__status">
          <header className="DashboardTwo__header">
            <div className="DashboardTwo__headLeft">
              <span className="DashboardTwo__headIcon">
                <FiPieChart />
              </span>
              <h3 className="DashboardTwo__title">Order Status</h3>
            </div>
          </header>

          <div className="DashboardTwo__body DashboardTwo__statusBody">
            <div className="DashboardTwo__donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    innerRadius="64%"
                    outerRadius="98%"
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={2}
                    stroke="#fff9f2"
                    strokeWidth={2}
                    animationDuration={1400}
                  >
                    {pieData.map((item) => (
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
              {orderList.map((item) => (
                <li
                  key={item.name}
                  className="DashboardTwo__legendItem"
                  style={{ backgroundColor: item.rowBg }}
                >
                  <span
                    className="DashboardTwo__legendDot"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="DashboardTwo__legendName">{item.name}</span>
                  <span className="DashboardTwo__legendRight">
                    <strong className="DashboardTwo__legendValue">
                      {item.value}
                    </strong>{' '}
                    <span className="DashboardTwo__legendPct">
                      ({item.percent})
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* ---------- 3. REVENUE SUMMARY ---------- */}
        <article className="DashboardTwo__card DashboardTwo__revenue">
          <header className="DashboardTwo__header">
            <div className="DashboardTwo__headLeft">
              <span className="DashboardTwo__headIcon">
                <FaRupeeSign />
              </span>
              <h3 className="DashboardTwo__title">Revenue Summary</h3>
            </div>
          </header>

          <div className="DashboardTwo__body DashboardTwo__revenueBody">
            <div className="DashboardTwo__revenueHero">
              <div className="DashboardTwo__revenueMain">
                <h2 className="DashboardTwo__revenueAmount">
                  <DashboardTwoCounter end={totalRevenue} prefix="₹" />
                </h2>
                <span className="DashboardTwo__revenueBadge">
                  <FiArrowUp />
                  {revenueBadgeText}
                </span>
              </div>

              <DashboardTwoGrowthGraphic />
            </div>

            <div className="DashboardTwo__revenueStats">
              <div className="DashboardTwo__miniStat">
                <span className="DashboardTwo__miniIcon">
                  <FaWallet />
                </span>
                <div className="DashboardTwo__miniInfo">
                  <span className="DashboardTwo__miniLabel">Avg Order Value</span>
                  <strong className="DashboardTwo__miniValue">₹{Math.round(avgOrderValue).toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <div className="DashboardTwo__miniDivider" />

              <div className="DashboardTwo__miniStat">
                <span className="DashboardTwo__miniIcon">
                  <FiShoppingCart />
                </span>
                <div className="DashboardTwo__miniInfo">
                  <span className="DashboardTwo__miniLabel">Total Orders</span>
                  <strong className="DashboardTwo__miniValue">{Number(totalOrdersCount).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export default DashboardTwo