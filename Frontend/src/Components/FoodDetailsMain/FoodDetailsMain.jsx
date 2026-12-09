import React, { useState } from 'react'
import './FoodDetailsMain.css'
import heroImg from '../../assets/delicious-1.png'
import img1 from '../../assets/delicious-2.png'
import img2 from '../../assets/delicious-10.png'
import img3 from '../../assets/delicious-4.png'
import img4 from '../../assets/delicious-5.png'
import img5 from '../../assets/delicious-8.png'
import img6 from '../../assets/delicious-3.png'

const dishes = [
  { id: 1, name: 'Veg Biryani', price: 180, veg: true, best: true, image: img1, text: 'Basmati rice layered with spiced vegetables, herbs and saffron.' },
  { id: 2, name: 'Egg Biryani', price: 200, veg: false, best: false, image: img2, text: 'Boiled eggs tossed in masala and served with fragrant rice.' },
  { id: 3, name: 'Chicken Biryani', price: 250, veg: false, best: true, image: img3, text: 'Marinated chicken slow-cooked with rice, mint and fried onions.' },
  { id: 4, name: 'Mutton Biryani', price: 350, veg: false, best: true, image: img4, text: 'Tender mutton pieces cooked on dum with aromatic rice.' },
  { id: 5, name: 'Prawn Biryani', price: 400, veg: false, best: false, image: img5, text: 'Juicy spiced prawns layered with rice, mint and coriander.' },
  { id: 6, name: 'Special Prawn Biryani', price: 450, veg: false, best: false, image: img6, text: 'Extra prawns, saffron and rich masala in the chef’s special.' },
  { id: 7, name: 'Paneer Biryani', price: 220, veg: true, best: true, image: img1, text: 'Soft paneer cubes in masala, layered with saffron rice.' },
  { id: 8, name: 'Mushroom Biryani', price: 210, veg: true, best: false, image: img2, text: 'Earthy mushrooms cooked with whole spices and rice.' },
  { id: 9, name: 'Chicken Tikka Biryani', price: 280, veg: false, best: true, image: img3, text: 'Smoky chicken tikka folded into spiced basmati rice.' },
  { id: 10, name: 'Hyderabadi Chicken Biryani', price: 290, veg: false, best: false, image: img4, text: 'A bold, spicy dum biryani with mint and fried onions.' },
  { id: 11, name: 'Fish Biryani', price: 320, veg: false, best: false, image: img5, text: 'Spiced fish pieces layered with fragrant rice and herbs.' },
  { id: 12, name: 'Special Mutton Biryani', price: 420, veg: false, best: true, image: img6, text: 'Extra mutton and rich masala, slow-cooked on dum.' },
]

const INITIAL_COUNT = 6

const filters = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'nonveg', label: 'Non-veg' },
  { id: 'best', label: 'Bestseller' },
]

const FoodDetailsMain = () => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [cart, setCart] = useState({})
  const [showMore, setShowMore] = useState(false)

  const visible = dishes.filter((dish) => {
    const matches = dish.name.toLowerCase().includes(search.trim().toLowerCase())
    if (filter === 'veg') return matches && dish.veg
    if (filter === 'nonveg') return matches && !dish.veg
    if (filter === 'best') return matches && dish.best
    return matches
  })

  const shown = showMore ? visible : visible.slice(0, INITIAL_COUNT)

  const update = (id, step) =>
    setCart((old) => ({ ...old, [id]: Math.max(0, (old[id] || 0) + step) }))

  const itemCount = dishes.reduce((sum, d) => sum + (cart[d.id] || 0), 0)
  const total = dishes.reduce((sum, d) => sum + (cart[d.id] || 0) * d.price, 0)

  return (
    <div className="FoodDetailsMain">
      <nav className="FoodDetailsMain-breadcrumb" aria-label="Breadcrumb">
        Home / Bhubaneswar / <strong>Hotel Tazz Odisha</strong>
      </nav>

      <header className="FoodDetailsMain-hero">
        <img src={heroImg} alt="Signature dish at Hotel Tazz Odisha" className="FoodDetailsMain-heroImage" />
        <div className="FoodDetailsMain-heroInfo">
          <h1 className="FoodDetailsMain-title">Hotel Tazz Odisha</h1>
          <p className="FoodDetailsMain-cuisine">Chinese, Biryani</p>
          <div className="FoodDetailsMain-stats">
            <span className="FoodDetailsMain-rating">★ 3.9 (1.2K+ ratings)</span>
            <span className="FoodDetailsMain-stat">₹200 for two</span>
            <span className="FoodDetailsMain-stat">30-40 mins</span>
          </div>
          <p className="FoodDetailsMain-outlet">Outlet: Old BBSR</p>
          <p className="FoodDetailsMain-timing">Closes 10:30 pm</p>
          <p className="FoodDetailsMain-about">
            Enjoy flavourful biryani and Chinese favourites, made for family lunches,
            quick dinners and get-togethers with friends.
          </p>
          <ul className="FoodDetailsMain-features">
            <li className="FoodDetailsMain-feature">Veg and non-veg choices</li>
            <li className="FoodDetailsMain-feature">Biryani and Chinese menu</li>
            <li className="FoodDetailsMain-feature">Delivery in 30-40 mins</li>
          </ul>
        </div>
      </header>

      <div className="FoodDetailsMain-toolbar">
        <input
          type="search"
          className="FoodDetailsMain-search"
          placeholder="Search for dishes"
          aria-label="Search for dishes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="FoodDetailsMain-filters">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              className={`FoodDetailsMain-filter ${filter === item.id ? 'FoodDetailsMain-filterActive' : ''}`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <h2 className="FoodDetailsMain-heading">Biryani ({visible.length})</h2>
      {visible.length === 0 && (
        <p className="FoodDetailsMain-empty">No dishes match. Try another name or choose All.</p>
      )}

      <div className="FoodDetailsMain-grid">
        {shown.map((dish) => (
          <article className="FoodDetailsMain-card" key={dish.id}>
            <div className="FoodDetailsMain-content">
              <span
                className={`FoodDetailsMain-mark ${dish.veg ? 'FoodDetailsMain-veg' : 'FoodDetailsMain-nonveg'}`}
                role="img"
                aria-label={dish.veg ? 'Vegetarian' : 'Non-vegetarian'}
              />
              {dish.best && <span className="FoodDetailsMain-badge">Bestseller</span>}
              <h3 className="FoodDetailsMain-name">{dish.name}</h3>
              <p className="FoodDetailsMain-price">₹{dish.price}</p>
              <p className="FoodDetailsMain-text">{dish.text}</p>
            </div>
            <div className="FoodDetailsMain-media">
              <img src={dish.image} alt={dish.name} className="FoodDetailsMain-image" />
              {cart[dish.id] ? (
                <div className="FoodDetailsMain-counter">
                  <button type="button" className="FoodDetailsMain-step" onClick={() => update(dish.id, -1)} aria-label={`Remove one ${dish.name}`}>−</button>
                  <span>{cart[dish.id]}</span>
                  <button type="button" className="FoodDetailsMain-step" onClick={() => update(dish.id, 1)} aria-label={`Add one ${dish.name}`}>+</button>
                </div>
              ) : (
                <button type="button" className="FoodDetailsMain-add" onClick={() => update(dish.id, 1)}>ADD</button>
              )}
            </div>
          </article>
        ))}
      </div>

      {visible.length > INITIAL_COUNT && (
        <div className="FoodDetailsMain-moreWrap">
          <button
            type="button"
            className="FoodDetailsMain-viewMore"
            onClick={() => setShowMore(!showMore)}
            aria-expanded={showMore}
          >
            {showMore ? 'View less' : `View more (${visible.length - INITIAL_COUNT})`}
          </button>
        </div>
      )}

      {itemCount > 0 && (
        <div className="FoodDetailsMain-cartBar" role="status">
          <span>{itemCount} {itemCount === 1 ? 'item' : 'items'} in cart</span>
          <strong>₹{total.toLocaleString('en-IN')}</strong>
        </div>
      )}
    </div>
  )
}

export default FoodDetailsMain