import React, { useEffect, useState } from 'react'
import { FiShoppingBag, FiUsers, FiBox, FiArrowUp } from 'react-icons/fi'
import { FaRupeeSign } from 'react-icons/fa'
import './DashboardOne.css'

/* Count-up number: runs from 0 to `end` when the component mounts */
const DashboardOneCounter = ({ end, duration = 2000, prefix = '' }) => {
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
    let startTime = null

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setValue(Math.floor(easeOutCubic(progress) * end))

      if (progress < 1) {
        frameId = requestAnimationFrame(animate)
      } else {
        setValue(end)
      }
    }

    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [end, duration])

  return (
    <>
      {prefix}
      {value.toLocaleString('en-IN')}
    </>
  )
}

/* Smooth SVG Sparkline matching the card's bottom-right trend chart */
const SparklineChart = ({ id, points, endDot }) => {
  const gradientId = `DashboardOne-sparkGrad-${id}`
  const linePath = `M ${points}`
  const areaPath = `M ${points} L 112,48 L 4,48 Z`

  return (
    <svg
      className="DashboardOne__sparkline"
      viewBox="0 0 116 48"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--DashboardOne-spark)"
            stopOpacity="0.32"
          />
          <stop
            offset="100%"
            stopColor="var(--DashboardOne-spark)"
            stopOpacity="0.0"
          />
        </linearGradient>
      </defs>

      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        stroke="var(--DashboardOne-spark)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {endDot && (
        <circle
          cx={endDot.cx}
          cy={endDot.cy}
          r="3.2"
          fill="var(--DashboardOne-spark)"
        />
      )}
    </svg>
  )
}

const DashboardOne = () => {
  const stats = [
    {
      id: 1,
      title: 'Total Orders',
      value: 1245,
      growth: 12,
      icon: <FiShoppingBag />,
      theme: 'orange',
      sparkPoints:
        '4,44 C14,42 18,35 26,27 C34,19 42,21 50,24 C58,27 64,29 72,22 C80,15 88,6 96,7 C103,8 108,13 112,17',
    },
    {
      id: 2,
      title: 'Total Customers',
      value: 8640,
      growth: 18,
      icon: <FiUsers />,
      theme: 'blue',
      sparkPoints:
        '4,44 C12,43 18,41 24,35 C30,29 36,27 42,31 C48,35 54,36 60,29 C66,22 72,18 78,22 C84,26 90,26 96,19 C102,13 107,9 111,6',
      endDot: { cx: 111, cy: 6 },
    },
    {
      id: 3,
      title: 'Total Revenue',
      value: 648250,
      prefix: '₹',
      growth: 20,
      icon: <FaRupeeSign />,
      theme: 'green',
      sparkPoints:
        '4,44 C14,43 20,39 26,33 C32,27 38,27 44,31 C50,35 56,34 62,27 C68,20 74,21 80,24 C86,27 92,16 98,10 C104,5 108,9 112,13',
      endDot: { cx: 112, cy: 13 },
    },
    {
      id: 4,
      title: 'Total Products',
      value: 248,
      growth: 5,
      icon: <FiBox />,
      theme: 'purple',
      sparkPoints:
        '4,44 C14,43 20,40 26,34 C32,28 38,28 44,32 C50,36 56,34 62,24 C68,14 74,13 80,18 C86,23 92,31 98,25 C104,19 108,11 111,7',
      endDot: { cx: 111, cy: 7 },
    },
  ]

  return (
    <section className="DashboardOne">
      <div className="DashboardOne__grid">
        {stats.map((item) => (
          <article
            key={item.id}
            className={`DashboardOne__card DashboardOne__card--${item.theme}`}
          >
            <div className="DashboardOne__iconWrap">
              <div className="DashboardOne__iconBox">{item.icon}</div>
              <span className="DashboardOne__iconGlow" aria-hidden="true" />
            </div>

            <div className="DashboardOne__content">
              <p className="DashboardOne__title">{item.title}</p>
              <h3 className="DashboardOne__value">
                <DashboardOneCounter end={item.value} prefix={item.prefix} />
              </h3>
              <span className="DashboardOne__badge">
                <FiArrowUp />+{item.growth}%
              </span>
            </div>

            <SparklineChart
              id={item.id}
              points={item.sparkPoints}
              endDot={item.endDot}
            />
          </article>
        ))}
      </div>
    </section>
  )
}

export default DashboardOne