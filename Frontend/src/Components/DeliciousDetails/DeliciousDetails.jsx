import React, { useState } from 'react'
import './DeliciousDetails.css'
import mainImg from '../../assets/delicious-1.png'
import related1 from '../../assets/delicious-2.png'
import related2 from '../../assets/delicious-3.png'
import related3 from '../../assets/delicious-5.png'
import related4 from '../../assets/delicious-7.png'

const product = {
  name: 'Beef Burger',
  price: 199,
  oldPrice: 249,
  summary:
    'These are the ultimate steakhouse burgers. They are packed with flavor and reliably juicy, even when cooked to well-done.',
  categories: ['Burgers', 'Happy Meal'],
  tags: ['Burgers', 'Chicken', 'Food'],
}

const tabs = [
  {
    label: 'Description',
    text: 'A thick, seared beef patty in a soft toasted bun, layered with fresh greens, creamy sauce, peppers and a smoky glaze. Made to order and served hot.',
  },
  { label: 'Reviews (0)', text: 'There are no reviews yet. Order this burger and be the first to review it.' },
  { label: 'Location', text: 'Select your location to see delivery availability.' },
  { label: 'More Offers', text: 'There are no other offers for this item right now.' },
  { label: 'Store Policies', text: 'Item will be shipped in 1-2 business days.' },
  { label: 'Inquiries', text: 'Have a question about this item? Use the Ask a Question button above.' },
]

const related = [
  { id: 1, name: 'Dancing Fajita', category: 'Specialities', price: 349, image: related1 },
  { id: 2, name: 'Chicken Zone', category: 'Calzone', price: 299, image: related2 },
  { id: 3, name: 'Lunch cum Hi-Tea Buffet', category: 'Hi Tea', price: 599, image: related3 },
  { id: 4, name: 'Chicken Tikka Burger', category: 'Burgers', price: 179, image: related4 },
]

const money = (value) => `₹${value.toLocaleString('en-IN')}`

const highlights = [
  { title: 'The patty', text: 'Seasoned and seared for a crisp, brown crust and a juicy centre.' },
  { title: 'The bun', text: 'Soft and lightly toasted, so it holds the sauce without turning soggy.' },
  { title: 'The toppings', text: 'Crunchy greens, red peppers, creamy sauce and a smoky glaze.' },
  { title: 'Best with', text: 'Hot, salted fries and a chilled drink.' },
]

const DeliciousDetails = () => {
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [message, setMessage] = useState('')

  const changeQuantity = (step) => setQuantity((q) => Math.max(1, q + step))

  // Connect these messages to your cart logic
  const addToCart = (name, count) => setMessage(`${count} × ${name} added to cart`)

  return (
    <section className="DeliciousDetails">
      <div className="DeliciousDetails-container">
        <div className="DeliciousDetails-top">
          <div className="DeliciousDetails-media">
            <span className="DeliciousDetails-sale">Sale!</span>
            <button
              type="button"
              className="DeliciousDetails-zoom"
              onClick={() => setZoomed(!zoomed)}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              aria-pressed={zoomed}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="10" cy="10" r="6.5" />
                <path d="M15 15l6 6" />
              </svg>
            </button>
            <div className="DeliciousDetails-frame">
              <img
                src={mainImg}
                alt={product.name}
                className={`DeliciousDetails-image ${zoomed ? 'DeliciousDetails-imageZoomed' : ''}`}
              />
            </div>
          </div>

          <div className="DeliciousDetails-info">
            <h1 className="DeliciousDetails-title">{product.name}</h1>
            <div className="DeliciousDetails-prices">
              <span className="DeliciousDetails-price">{money(product.price)}</span>
              <del className="DeliciousDetails-oldPrice">{money(product.oldPrice)}</del>
            </div>
            <p className="DeliciousDetails-summary">{product.summary}</p>
            <span className="DeliciousDetails-saving">You save {money(product.oldPrice - product.price)}</span>

            <div className="DeliciousDetails-actions">
              <div className="DeliciousDetails-quantity">
                <button type="button" className="DeliciousDetails-step" onClick={() => changeQuantity(-1)} aria-label="Decrease quantity">−</button>
                <span className="DeliciousDetails-count">{quantity}</span>
                <button type="button" className="DeliciousDetails-step" onClick={() => changeQuantity(1)} aria-label="Increase quantity">+</button>
              </div>
              <button type="button" className="DeliciousDetails-cart" onClick={() => addToCart(product.name, quantity)}>
                Add To Cart
              </button>
            </div>
            <p className="DeliciousDetails-message" role="status">{message}</p>

            <p className="DeliciousDetails-shipping">Item will be shipped in 1-2 business days</p>
            <button type="button" className="DeliciousDetails-ask" onClick={() => setActiveTab(5)}>
              <span className="DeliciousDetails-askIcon">?</span> Ask a Question
            </button>

            <p className="DeliciousDetails-meta">
              <strong>Categories:</strong> {product.categories.join(', ')}
            </p>
            <p className="DeliciousDetails-meta">
              <strong>Tags:</strong> {product.tags.join(', ')}
            </p>
          </div>
        </div>

        <div className="DeliciousDetails-tabs" role="tablist">
          {tabs.map((tab, index) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={activeTab === index}
              className={`DeliciousDetails-tab ${activeTab === index ? 'DeliciousDetails-tabActive' : ''}`}
              onClick={() => setActiveTab(index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="DeliciousDetails-panel" role="tabpanel">
          <h2 className="DeliciousDetails-heading">{tabs[activeTab].label}</h2>
          <p className="DeliciousDetails-text">{tabs[activeTab].text}</p>
          {activeTab === 0 && (
            <>
              <p className="DeliciousDetails-text">
                Every bite brings together smoky, creamy, spicy and fresh flavours. It works as a quick lunch,
                an evening treat or the centre of a meal shared with friends. Enjoy it soon after delivery,
                while the patty is warm and the greens are still crisp.
              </p>
              <div className="DeliciousDetails-highlights">
                {highlights.map((item) => (
                  <div className="DeliciousDetails-highlight" key={item.title}>
                    <h3 className="DeliciousDetails-highlightTitle">{item.title}</h3>
                    <p className="DeliciousDetails-highlightText">{item.text}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <h2 className="DeliciousDetails-heading">Related Products</h2>
        <div className="DeliciousDetails-grid">
          {related.map((item) => (
            <article className="DeliciousDetails-card" key={item.id}>
              <button
                type="button"
                className="DeliciousDetails-cardCart"
                onClick={() => addToCart(item.name, 1)}
                aria-label={`Add ${item.name} to cart`}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 4h2l2.5 11h11L21 7H6" />
                  <circle cx="9" cy="20" r="1.5" />
                  <circle cx="17" cy="20" r="1.5" />
                </svg>
              </button>
              <img src={item.image} alt={item.name} className="DeliciousDetails-cardImage" />
              <span className="DeliciousDetails-cardCategory">{item.category}</span>
              <h3 className="DeliciousDetails-cardName">{item.name}</h3>
              <span className="DeliciousDetails-cardPrice">{money(item.price)}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default DeliciousDetails