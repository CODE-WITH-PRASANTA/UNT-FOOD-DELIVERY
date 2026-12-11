import React, { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import FoodDetailsMain from '../../Components/FoodDetailsMain/FoodDetailsMain'
import FoodDetailsTwo from '../../Components/FoodDetailsTwo/FoodDetailsTwo'

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const FoodDetails = () => {
  const { categorySlug, foodSlug } = useParams()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id')

  const [allFoods, setAllFoods] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/foods`).then((r) => r.json()),
      fetch(`${import.meta.env.VITE_API_URL}/restaurants`).then((r) => r.json()),
    ])
      .then(([foodJson, restJson]) => {
        if (!active) return
        const foodList = Array.isArray(foodJson.data) ? foodJson.data : []
        const restList = Array.isArray(restJson.data) ? restJson.data : []
        setAllFoods(foodList.filter((f) => f.status === 'Active'))
        setRestaurants(restList.filter((r) => r.status === 'Approved'))
      })
      .catch(() => {
        if (active) {
          setAllFoods([])
          setRestaurants([])
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [categorySlug, foodSlug, idParam])

  const selectedFood = useMemo(() => {
    if (allFoods.length === 0) return null
    if (idParam) {
      const byId = allFoods.find((f) => f._id === idParam)
      if (byId) return byId
    }
    if (foodSlug) {
      const exact = allFoods.find(
        (f) =>
          toSlug(f.name) === foodSlug &&
          (!categorySlug || toSlug(f.category || 'food') === categorySlug)
      )
      if (exact) return exact
      const byName = allFoods.find((f) => toSlug(f.name) === foodSlug)
      if (byName) return byName
    }
    return allFoods[0] || null
  }, [allFoods, categorySlug, foodSlug, idParam])

  return (
    <div>
      <FoodDetailsMain
        food={selectedFood}
        allFoods={allFoods}
        loading={loading}
      />
      <FoodDetailsTwo
        food={selectedFood}
        restaurants={restaurants}
      />
    </div>
  )
}

export default FoodDetails
