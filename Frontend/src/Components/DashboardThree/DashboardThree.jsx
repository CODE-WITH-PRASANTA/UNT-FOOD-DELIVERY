import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiList,
  FiZap,
  FiAward,
  FiArrowRight,
  FiArrowUp,
  FiPlus,
  FiBox,
  FiBarChart2,
  FiUsers,
} from 'react-icons/fi'
import {
  FaHamburger,
  FaPizzaSlice,
  FaIceCream,
  FaHotdog,
  FaCookieBite,
} from 'react-icons/fa'
import './DashboardThree.css'

/* ---------------- DATA ---------------- */
const DashboardThreeOrders = [
  {
    id: '#UNT1245',
    customer: 'Rohit Sharma',
    amount: '₹1,250',
    status: 'Delivered',
    date: 'Dec 08, 2026',
  },
  {
    id: '#UNT1244',
    customer: 'Priya Das',
    amount: '₹980',
    status: 'Processing',
    date: 'Dec 08, 2026',
  },
  {
    id: '#UNT1243',
    customer: 'Amit Kumar',
    amount: '₹1,560',
    status: 'Shipped',
    date: 'Dec 07, 2026',
  },
  {
    id: '#UNT1242',
    customer: 'Neha Singh',
    amount: '₹730',
    status: 'Pending',
    date: 'Dec 07, 2026',
  },
  {
    id: '#UNT1241',
    customer: 'Suresh Patel',
    amount: '₹1,120',
    status: 'Delivered',
    date: 'Dec 06, 2026',
  },
]

const DashboardThreeProducts = [
  {
    id: 1,
    name: 'Chicken Biryani',
    sold: '2,850 Sold',
    growth: '+28%',
    icon: <FaHamburger />,
    theme: 'orange',
  },
  {
    id: 2,
    name: 'Paneer Butter Masala',
    sold: '2,120 Sold',
    growth: '+22%',
    icon: <FaHotdog />,
    theme: 'amber',
  },
  {
    id: 3,
    name: 'Veg Pizza Combo',
    sold: '1,980 Sold',
    growth: '+20%',
    icon: <FaPizzaSlice />,
    theme: 'peach',
  },
  {
    id: 4,
    name: 'Masala Dosa',
    sold: '1,760 Sold',
    growth: '+18%',
    icon: <FaCookieBite />,
    theme: 'cream',
  },
  {
    id: 5,
    name: 'Choco Ice Cream',
    sold: '1,520 Sold',
    growth: '+15%',
    icon: <FaIceCream />,
    theme: 'apricot',
  },
]

const DashboardThreeActions = [
  { id: 1, label: 'Add Product', icon: <FiPlus />, theme: 'orange' },
  { id: 2, label: 'Manage Orders', icon: <FiBox />, theme: 'peach' },
  { id: 3, label: 'View Reports', icon: <FiBarChart2 />, theme: 'cream' },
  { id: 4, label: 'Manage Users', icon: <FiUsers />, theme: 'apricot' },
]

/* ---------------- COMPONENT ---------------- */
const DashboardThree = ({
  recentOrders = [],
  topProducts = [],
  quickActions = [],
  ordersPath = '/all-orders',
  productsPath = '/food-management',
}) => {
  const navigate = useNavigate()
  const productIcons = [<FaHamburger />, <FaHotdog />, <FaPizzaSlice />, <FaIceCream />, <FaCookieBite />]
  const themes = ['orange', 'amber', 'yellow', 'peach', 'apricot']
  const actions = quickActions.length > 0 ? quickActions : DashboardThreeActions

  return (
    <section className="DashboardThree">
      <div className="DashboardThree__grid">
        {/* ---------- 1. RECENT ORDERS ---------- */}
        <article className="DashboardThree__card DashboardThree__orders">
          <header className="DashboardThree__header">
            <h3 className="DashboardThree__title">
              <span className="DashboardThree__titleIconBox">
                <FiList className="DashboardThree__titleIcon" />
              </span>
              Recent Orders
            </h3>
            <button type="button" className="DashboardThree__viewAll" onClick={() => navigate(ordersPath)}>
              View All <FiArrowRight />
            </button>
          </header>

          <div className="DashboardThree__body">
            <div className="DashboardThree__tableWrap">
              <table className="DashboardThree__table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No orders recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        style={order.to ? { cursor: 'pointer' } : undefined}
                        onClick={() => order.to && navigate(order.to)}
                      >
                        <td
                          data-label="Order ID"
                          className="DashboardThree__orderId"
                        >
                          {order.orderNumber || order.id}
                        </td>
                        <td data-label="Customer">{order.customer}</td>
                        <td
                          data-label="Amount"
                          className="DashboardThree__amount"
                        >
                          {order.amount}
                        </td>
                        <td data-label="Status">
                          <span
                            className={`DashboardThree__status DashboardThree__status--${String(order.status || 'pending').toLowerCase()}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td data-label="Date" className="DashboardThree__date">
                          {order.date}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </article>

        {/* ---------- 2. TOP SELLING PRODUCTS ---------- */}
        <article className="DashboardThree__card DashboardThree__top">
          <header className="DashboardThree__header">
            <h3 className="DashboardThree__title">
              <span className="DashboardThree__titleIconBox">
                <FiAward className="DashboardThree__titleIcon" />
              </span>
              Top Selling Foods
            </h3>
            <button type="button" className="DashboardThree__viewAll" onClick={() => navigate(productsPath)}>
              View All <FiArrowRight />
            </button>
          </header>

          <div className="DashboardThree__body">
            {topProducts.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '24px', color: '#64748b', margin: 0 }}>
                No food sales recorded yet.
              </p>
            ) : (
              <ul className="DashboardThree__list">
                {topProducts.map((product, idx) => (
                  <li key={product.id || product.name} className="DashboardThree__product">
                    <span
                      className={`DashboardThree__productImg DashboardThree__productImg--${product.theme || themes[idx % themes.length]}`}
                    >
                      {product.icon || productIcons[idx % productIcons.length]}
                    </span>

                    <span className="DashboardThree__productName">
                      {product.name}
                    </span>

                    <span className="DashboardThree__productSold">
                      {product.sold}
                    </span>

                    <span className="DashboardThree__growth">
                      {product.revenue || product.growth}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>

        {/* ---------- 3. QUICK ACTIONS ---------- */}
        <article className="DashboardThree__card DashboardThree__actions">
          <header className="DashboardThree__header">
            <h3 className="DashboardThree__title">
              <span className="DashboardThree__titleIconBox">
                <FiZap className="DashboardThree__titleIcon" />
              </span>
              Quick Actions
            </h3>
          </header>

          <div className="DashboardThree__body">
            <div className="DashboardThree__actionGrid">
              {actions.map((action) => (
                <button
                  type="button"
                  key={action.id}
                  className={`DashboardThree__action DashboardThree__action--${action.theme}`}
                  onClick={() => action.path && navigate(action.path)}
                >
                  <span className="DashboardThree__actionIcon">
                    {action.icon}
                  </span>
                  <span className="DashboardThree__actionLabel">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export default DashboardThree