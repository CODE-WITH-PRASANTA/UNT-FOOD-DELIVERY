import React from 'react'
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
const DashboardThree = () => {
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
            <button type="button" className="DashboardThree__viewAll">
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
                  {DashboardThreeOrders.map((order) => (
                    <tr key={order.id}>
                      <td
                        data-label="Order ID"
                        className="DashboardThree__orderId"
                      >
                        {order.id}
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
                          className={`DashboardThree__status DashboardThree__status--${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td data-label="Date" className="DashboardThree__date">
                        {order.date}
                      </td>
                    </tr>
                  ))}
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
              Top Selling Products
            </h3>
            <button type="button" className="DashboardThree__viewAll">
              View All <FiArrowRight />
            </button>
          </header>

          <div className="DashboardThree__body">
            <ul className="DashboardThree__list">
              {DashboardThreeProducts.map((product) => (
                <li key={product.id} className="DashboardThree__product">
                  <span
                    className={`DashboardThree__productImg DashboardThree__productImg--${product.theme}`}
                  >
                    {product.icon}
                  </span>

                  <span className="DashboardThree__productName">
                    {product.name}
                  </span>

                  <span className="DashboardThree__productSold">
                    {product.sold}
                  </span>

                  <span className="DashboardThree__growth">
                    <FiArrowUp /> {product.growth}
                  </span>
                </li>
              ))}
            </ul>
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
              {DashboardThreeActions.map((action) => (
                <button
                  type="button"
                  key={action.id}
                  className={`DashboardThree__action DashboardThree__action--${action.theme}`}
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