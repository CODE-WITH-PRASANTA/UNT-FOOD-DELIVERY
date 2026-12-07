import React from 'react'
import {
  FiCreditCard,
  FiClock,
  FiCheck,
  FiTrendingUp,
  FiArrowUp,
  FiBarChart2,
} from 'react-icons/fi'
import './WalletManagementMain.css'

const WALLET_CARDS = [
  {
    id: 'balance',
    label: 'Total Wallet Balance',
    value: '₹8,45,600',
    trend: '+12%',
    tone: 'blue',
    icon: <FiCreditCard />,
    watermark: <FiCreditCard />,
  },
  {
    id: 'pending',
    label: 'Pending Settlements',
    value: '₹56,800',
    trend: '+8%',
    tone: 'orange',
    icon: <FiClock />,
    watermark: <FiClock />,
  },
  {
    id: 'paid',
    label: 'Total Paid to Restaurants',
    value: '₹6,63,400',
    trend: '+15%',
    tone: 'green',
    icon: <FiCheck />,
    watermark: <FiCheck />,
  },
  {
    id: 'transactions',
    label: 'Total Transactions',
    value: '248',
    trend: '+10%',
    tone: 'purple',
    icon: <FiTrendingUp />,
    watermark: <FiBarChart2 />,
  },
]

const WalletManagementMain = () => {
  return (
    <section className="WalletManagementMain" aria-label="Wallet summary metrics">
      <div className="WalletManagementMain__grid">
        {WALLET_CARDS.map((card) => (
          <article
            key={card.id}
            className={`WalletManagementMain__card WalletManagementMain__card--${card.tone}`}
          >
            <div className="WalletManagementMain__iconBox" aria-hidden="true">
              {card.icon}
            </div>

            <div className="WalletManagementMain__content">
              <p className="WalletManagementMain__label">{card.label}</p>
              <h3 className="WalletManagementMain__value">{card.value}</h3>
              <span className="WalletManagementMain__badge">
                <FiArrowUp aria-hidden="true" />
                {card.trend}
              </span>
            </div>

            <div className="WalletManagementMain__watermark" aria-hidden="true">
              {card.watermark}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default WalletManagementMain