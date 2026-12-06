import React from 'react'
import {
  FiShoppingBag,
  FiZap,
  FiAward,
  FiArrowRight,
  FiArrowUp,
  FiPlus,
  FiBox,
  FiClipboard,
  FiUsers,
} from 'react-icons/fi'
import { FaHamburger, FaPizzaSlice, FaIceCream } from 'react-icons/fa'
import './DashboardThree.css'

/* ---------------- DATA ---------------- */
const DashboardThreeOrders = [
  {
    id: '#UNT1001',
    customer: 'Rohit Sharma',
    item: 'Chicken Biryani',
    date: '02 Dec 2026',
    amount: '₹1,250',
    status: 'Delivered',
  },
  {
    id: '#UNT1002',
    customer: 'Priya Das',
    item: 'Paneer Butter Masala',
    date: '01 Dec 2026',
    amount: '₹980',
    status: 'Processing',
  },
  {
    id: '#UNT1003',
    customer: 'Amit Kumar',
    item: 'Veg Pizza Combo',
    date: '01 Dec 2026',
    amount: '₹1,570',
    status: 'Shipped',
  },
  {
    id: '#UNT1004',
    customer: 'Neha Singh',
    item: 'Masala Dosa',
    date: '30 Nov 2026',
    amount: '₹850',
    status: 'Delivered',
  },
]

const DashboardThreeActions = [
  { id: 1, label: 'Add Product', icon: <FiPlus />, theme: 'orange' },
  { id: 2, label: 'Manage Products', icon: <FiBox />, theme: 'navy' },
  { id: 3, label: 'View Orders', icon: <FiClipboard />, theme: 'sky' },
  { id: 4, label: 'Manage Team', icon: <FiUsers />, theme: 'indigo' },
]

const DashboardThreeProducts = [
  {
    id: 1,
    name: 'Chicken Biryani',
    sold: '850 Units Sold',
    amount: '₹1,42,500',
    growth: '+15%',
    icon: <FaHamburger />,
    theme: 'orange',
  },
  {
    id: 2,
    name: 'Veg Pizza Combo',
    sold: '720 Units Sold',
    amount: '₹1,18,000',
    growth: '+12%',
    icon: <FaPizzaSlice />,
    theme: 'navy',
  },
  {
    id: 3,
    name: 'Choco Ice Cream',
    sold: '640 Units Sold',
    amount: '₹98,750',
    growth: '+10%',
    icon: <FaIceCream />,
    theme: 'sky',
  },
]

/* ---------------- COMPONENT ---------------- */
const DashboardThree = () => {
  return (
    <section className="DashboardThree">
      <div className="DashboardThree__grid">
        {/* ---------- RECENT ORDERS ---------- */}
        <article className="DashboardThree__card DashboardThree__orders">
          <header className="DashboardThree__header">
            <h3 className="DashboardThree__title">
              <FiShoppingBag className="DashboardThree__titleIcon" />
              Recent Orders
            </h3>
            <button type="button" className="DashboardThree__viewAll">
              View All <FiArrowRight />
            </button>
          </header>

          <div className="DashboardThree__tableWrap">
            <table className="DashboardThree__table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Item</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {DashboardThreeOrders.map((order) => (
                  <tr key={order.id}>
                    <td data-label="Order ID" className="DashboardThree__orderId">
                      {order.id}
                    </td>
                    <td data-label="Customer">{order.customer}</td>
                    <td data-label="Item">{order.item}</td>
                    <td data-label="Date">{order.date}</td>
                    <td data-label="Amount" className="DashboardThree__amount">
                      {order.amount}
                    </td>
                    <td data-label="Status">
                      <span
                        className={`DashboardThree__status DashboardThree__status--${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* ---------- QUICK ACTIONS ---------- */}
        <article className="DashboardThree__card DashboardThree__actions">
          <header className="DashboardThree__header">
            <h3 className="DashboardThree__title">
              <FiZap className="DashboardThree__titleIcon" />
              Quick Actions
            </h3>
          </header>

          <div className="DashboardThree__actionGrid">
            {DashboardThreeActions.map((action) => (
              <button
                type="button"
                key={action.id}
                className={`DashboardThree__action DashboardThree__action--${action.theme}`}
              >
                <span className="DashboardThree__actionIcon">{action.icon}</span>
                <span className="DashboardThree__actionLabel">{action.label}</span>
              </button>
            ))}
          </div>
        </article>

        {/* ---------- TOP SELLING PRODUCTS ---------- */}
        <article className="DashboardThree__card DashboardThree__top">
          <header className="DashboardThree__header">
            <h3 className="DashboardThree__title">
              <FiAward className="DashboardThree__titleIcon" />
              Top Selling Products
            </h3>
            <button type="button" className="DashboardThree__viewAll">
              View All <FiArrowRight />
            </button>
          </header>

          <ul className="DashboardThree__list">
            {DashboardThreeProducts.map((product) => (
              <li key={product.id} className="DashboardThree__product">
                <span
                  className={`DashboardThree__productImg DashboardThree__productImg--${product.theme}`}
                >
                  {product.icon}
                </span>

                <div className="DashboardThree__productInfo">
                  <strong className="DashboardThree__productName">{product.name}</strong>
                  <span className="DashboardThree__productSold">{product.sold}</span>
                </div>

                <div className="DashboardThree__productRight">
                  <strong className="DashboardThree__productAmount">{product.amount}</strong>
                  <span className="DashboardThree__growth">
                    <FiArrowUp /> {product.growth}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}

export default DashboardThree