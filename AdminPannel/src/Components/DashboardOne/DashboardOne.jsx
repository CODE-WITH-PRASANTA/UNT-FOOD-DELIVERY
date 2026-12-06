import React, { useEffect, useState } from 'react'
import { FiPackage, FiShoppingCart, FiUsers, FiArrowUp } from 'react-icons/fi'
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

const DashboardOne = () => {
  const stats = [
    {
      id: 1,
      title: 'Total Products',
      value: 248,
      growth: 12,
      icon: <FiPackage />,
      watermark: <FiPackage />,
      theme: 'orange',
    },
    {
      id: 2,
      title: 'Total Orders',
      value: 186,
      growth: 18,
      icon: <FiShoppingCart />,
      watermark: <FiShoppingCart />,
      theme: 'navy',
    },
    {
      id: 3,
      title: 'Total Customers',
      value: 1240,
      growth: 10,
      icon: <FiUsers />,
      watermark: <FiUsers />,
      theme: 'sky',
    },
    {
      id: 4,
      title: 'Total Revenue',
      value: 248500,
      prefix: '₹',
      growth: 8,
      icon: <FaRupeeSign />,
      watermark: <FaRupeeSign />,
      theme: 'indigo',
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
            <div className="DashboardOne__iconBox">{item.icon}</div>

            <div className="DashboardOne__content">
              <p className="DashboardOne__title">{item.title}</p>
              <h3 className="DashboardOne__value">
                <DashboardOneCounter end={item.value} prefix={item.prefix} />
              </h3>
              <span className="DashboardOne__badge">
                <FiArrowUp />+{item.growth}%
              </span>
            </div>

            <span className="DashboardOne__watermark">{item.watermark}</span>
          </article>
        ))}
      </div>
    </section>
  )
}

export default DashboardOne