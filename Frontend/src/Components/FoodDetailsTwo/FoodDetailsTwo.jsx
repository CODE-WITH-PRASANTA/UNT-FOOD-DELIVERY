import React from 'react'
import { Link } from 'react-router-dom'
import './FoodDetailsTwo.css'

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const FoodDetailsTwo = ({ food, restaurants = [] }) => {
  if (!food) return null

  const restName = food.restaurant?.restaurantName || 'UNT Partner Kitchen'
  const restCity = food.restaurant?.city || ''

  const otherRestaurants = restaurants.filter((r) => {
    const currentId = typeof food.restaurant === 'object' ? food.restaurant?._id : food.restaurant
    if (currentId && r._id === currentId) return false
    if (restCity && r.city) return r.city.toLowerCase() === restCity.toLowerCase()
    return true
  })

  return (
    <section className="FoodDetailsTwo">
      <div className="FoodDetailsTwo-wrap">
        {otherRestaurants.length > 0 && (
          <>
            <h2 className="FoodDetailsTwo-heading">
              More Restaurants {restCity ? `in ${restCity}` : ''}
            </h2>
            <div className="FoodDetailsTwo-related">
              {otherRestaurants.slice(0, 6).map((item) => (
                <Link
                  to={`/${toSlug(item.restaurantName || item._id)}`}
                  className="FoodDetailsTwo-place"
                  key={item._id}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <h3 className="FoodDetailsTwo-placeName">{item.restaurantName}</h3>
                  <p className="FoodDetailsTwo-placeText">{item.category || 'Restaurant'}</p>
                  <p className="FoodDetailsTwo-placeText">{[item.address, item.city].filter(Boolean).join(', ')}</p>
                </Link>
              ))}
            </div>
          </>
        )}

        <h2 className="FoodDetailsTwo-heading">About {food.name}</h2>
        <div className="FoodDetailsTwo-about">
          <div className="FoodDetailsTwo-aboutBody">
            <h3 className="FoodDetailsTwo-aboutTitle">
              {food.name} &mdash; {restName}
            </h3>
            <p className="FoodDetailsTwo-text">
              {food.description ||
                `${food.name} is freshly prepared under ${food.category} by ${restName}${restCity ? ` in ${restCity}` : ''}.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FoodDetailsTwo
