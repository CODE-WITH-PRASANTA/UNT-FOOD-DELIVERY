import React, { useState } from 'react'
import {
  FiSettings,
  FiArrowRight,
  FiCheck,
  FiLock,
} from 'react-icons/fi'
import './WalletManagementThree.css'

const INITIAL_SETTINGS = {
  autoSettlement: true,
  walletNotifications: true,
  lowBalanceAlert: true,
}

const WalletManagementThree = ({ onManageSettings, onToggleChange }) => {
  const [settings, setSettings] = useState(INITIAL_SETTINGS)

  const handleToggle = (key) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      if (typeof onToggleChange === 'function') {
        onToggleChange(next, key)
      }
      return next
    })
  }

  const toggleItems = [
    {
      key: 'autoSettlement',
      label: 'Auto Settlement',
      tone: 'orange',
      checked: settings.autoSettlement,
    },
    {
      key: 'walletNotifications',
      label: 'Wallet Notifications',
      tone: 'blue',
      checked: settings.walletNotifications,
    },
    {
      key: 'lowBalanceAlert',
      label: 'Low Balance Alert',
      tone: 'blue',
      checked: settings.lowBalanceAlert,
    },
  ]

  return (
    <section
      className="WalletManagementThree"
      aria-label="Wallet settings and security banner"
    >
      <div className="WalletManagementThree__grid">
        {/* ---------- LEFT: WALLET SETTINGS CARD ---------- */}
        <article className="WalletManagementThree__card WalletManagementThree__settingsCard">
          <header className="WalletManagementThree__settingsHead">
            <div className="WalletManagementThree__titleWrap">
              <div className="WalletManagementThree__titleRow">
                <FiSettings
                  className="WalletManagementThree__gearIcon"
                  aria-hidden="true"
                />
                <h3 className="WalletManagementThree__title">Wallet Settings</h3>
              </div>
              <p className="WalletManagementThree__subtitle">
                Configure wallet related settings
              </p>
            </div>

            <button
              type="button"
              className="WalletManagementThree__manageBtn"
              onClick={onManageSettings}
            >
              <span>Manage Settings</span>
              <FiArrowRight aria-hidden="true" />
            </button>
          </header>

          <div className="WalletManagementThree__toggles">
            {toggleItems.map((item) => (
              <div key={item.key} className="WalletManagementThree__toggleItem">
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.checked}
                  aria-label={`${item.label} (${item.checked ? 'Enable' : 'Disable'})`}
                  className={`WalletManagementThree__switch WalletManagementThree__switch--${item.tone} ${
                    item.checked ? 'is-on' : ''
                  }`}
                  onClick={() => handleToggle(item.key)}
                >
                  <span className="WalletManagementThree__switchThumb" />
                </button>

                <div className="WalletManagementThree__toggleMeta">
                  <span className="WalletManagementThree__toggleLabel">
                    {item.label}
                  </span>
                  <span
                    className={`WalletManagementThree__toggleState ${
                      item.checked ? 'is-enabled' : 'is-disabled'
                    }`}
                  >
                    ({item.checked ? 'Enable' : 'Disable'})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* ---------- RIGHT: SECURE & RELIABLE BANNER ---------- */}
        <article className="WalletManagementThree__card WalletManagementThree__securityCard">
          <div className="WalletManagementThree__badgeWrap" aria-hidden="true">
            <div className="WalletManagementThree__shieldBadge">
              <FiCheck className="WalletManagementThree__badgeCheck" />
            </div>
          </div>

          <div className="WalletManagementThree__securityBody">
            <h3 className="WalletManagementThree__securityTitle">
              Secure &amp; Reliable
            </h3>
            <p className="WalletManagementThree__securityText">
              Your transactions are protected with bank-grade security.
            </p>
          </div>

          <div className="WalletManagementThree__lockVisual" aria-hidden="true">
            <div className="WalletManagementThree__lockShield">
              <FiLock className="WalletManagementThree__lockIcon" />
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export default WalletManagementThree