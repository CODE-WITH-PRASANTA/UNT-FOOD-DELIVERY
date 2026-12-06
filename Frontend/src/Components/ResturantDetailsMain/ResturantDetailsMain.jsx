import React, { useState, useMemo, useEffect, useRef, useId } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import './ResturantDetailsMain.css'

/* ====================================================================
   REAL PHOTOS
   Put your photos inside:  src/assets/biryani/
   Names the page looks for (jpg, jpeg, png, webp or avif):
     hero-1, hero-2, hero-3, hero-4          -> big gallery on the left
     chicken-dum-biryani, mutton-hyderabadi-biryani, egg-biryani,
     paneer-tikka-biryani, veg-dum-biryani   -> biryani dishes
     chicken-65, paneer-tikka, ...           -> any dish id from MENU below
   Anything missing automatically shows a premium illustrated biryani.
==================================================================== */
const assetImages = import.meta.glob('../../assets/biryani/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
})

const findAsset = (name) => {
  const key = Object.keys(assetImages).find((k) => k.split('/').pop().split('.')[0] === name)
  return key ? assetImages[key] : null
}

/* ---------- restaurant data (same ids as the list page) ---------- */
const restaurants = [
  { id: 'wow-chicken-by-wow-momo', name: 'Wow! Chicken By Wow! Momo', ad: true, rating: 4.1, min: 35, max: 40, cuisines: 'Burger, Biryani, American, Fastfood', area: 'Jagmohan Nagar', veg: false, cost: 300, image: '' },
  { id: 'afiya-delight', name: 'Afiya Delight', ad: false, rating: 3.9, min: 35, max: 45, cuisines: 'Indian, Chinese, Tandoor', area: 'Kharabela Nagar', veg: false, cost: 400, image: '' },
  { id: 'barbeque-nation', name: 'Barbeque Nation', ad: true, rating: 4.1, min: 30, max: 35, cuisines: 'North Indian, Barbecue, Kebabs, Desserts', area: 'Chandrasekharpur', veg: false, cost: 1200, image: '' },
  { id: 'oberai-bakers-and-cafe', name: 'Oberai Bakers & Cafe', ad: false, rating: 4.4, min: 30, max: 35, cuisines: 'Biryani, Chinese, North Indian, Bakery', area: 'Lakshmi Sagar', veg: false, cost: 500, image: '' },
  { id: 'grilled-burgers', name: 'Grilled Burgers', ad: false, rating: 4.2, min: 25, max: 30, cuisines: 'Burger, Fast Food, Beverages', area: 'Saheed Nagar', veg: false, cost: 250, image: '' },
  { id: 'red-bucket-chicken', name: 'Red Bucket Chicken', ad: true, rating: 4.3, min: 25, max: 30, cuisines: 'Fried Chicken, Burger, Biryani', area: 'Patia', veg: false, cost: 350, image: '' },
  { id: 'royal-thali-house', name: 'Royal Thali House', ad: false, rating: 4.0, min: 35, max: 40, cuisines: 'North Indian, Thali, Biryani', area: 'Jaydev Vihar', veg: false, cost: 450, image: '' },
  { id: 'mushroom-dum-biryani', name: 'Mushroom Dum Biryani', ad: false, rating: 4.1, min: 40, max: 45, cuisines: 'Biryani, Hyderabadi, Mughlai', area: 'Rasulgarh', veg: false, cost: 420, image: '' },
  { id: 'biryani-by-kilo', name: 'Biryani By Kilo', ad: true, rating: 4.2, min: 50, max: 60, cuisines: 'Biryani, Hyderabadi, North Indian, Kebabs', area: 'Chandrasekharpur', veg: false, cost: 500, image: '' },
  { id: 'mirum', name: 'Mirum', ad: false, rating: 3.9, min: 50, max: 60, cuisines: 'Biryani, Continental, Indian', area: 'Khandagiri', veg: false, cost: 650, image: '' },
  { id: 'goila-butter-chicken', name: 'Goila Butter Chicken', ad: true, rating: 4.2, min: 40, max: 45, cuisines: 'North Indian, Biryani, Kebabs, Desserts', area: 'Prachi Enclave Rd', veg: false, cost: 450, image: '' },
  { id: 'greenchillyz', name: 'GreenChillyz', ad: false, rating: 4.3, min: 15, max: 20, cuisines: 'Indian, Chinese, Tandoor, Biryani', area: 'Ashok Nagar', veg: false, cost: 400, image: '' },
  { id: 'veg-meals-by-lunchbox', name: 'Veg Meals By Lunchbox', ad: true, rating: 4.3, min: 30, max: 35, cuisines: 'Biryani, Desserts, Beverages', area: 'Nayapalli', veg: true, cost: 250, image: '' },
  { id: 'bikkgane-biryani', name: 'Bikkgane Biryani', ad: false, rating: 4.3, min: 25, max: 35, cuisines: 'Biryani, Hyderabadi, Andhra, Kebabs', area: 'Cuttack Road, Bhubaneswar', veg: false, cost: 500, image: '' },
  { id: 'behrouz-biryani', name: 'Behrouz Biryani', ad: true, rating: 4.2, min: 35, max: 45, cuisines: 'Biryani, Mughlai, Lucknowi, Kebabs', area: 'Laxmisagar', veg: false, cost: 600, image: '' },
  { id: 'the-99-pizza', name: 'The 99 Pizza', ad: false, rating: 4.3, min: 25, max: 30, cuisines: 'Biryani, Mughlai, Lucknowi, Pizza', area: 'Laxmisagar', veg: false, cost: 300, image: '' },
  { id: 'hyderabad-house', name: 'Hyderabad House', ad: false, rating: 4.4, min: 30, max: 40, cuisines: 'Biryani, Hyderabadi, Kebabs', area: 'Unit 4', veg: false, cost: 550, image: '' },
  { id: 'kolkata-biryani-co', name: 'Kolkata Biryani Co.', ad: false, rating: 4.0, min: 35, max: 40, cuisines: 'Biryani, Bengali, Rolls', area: 'Old Town', veg: false, cost: 380, image: '' },
  { id: 'dum-pukht-express', name: 'Dum Pukht Express', ad: true, rating: 4.5, min: 40, max: 50, cuisines: 'Biryani, Awadhi, Mughlai', area: 'Saheed Nagar', veg: false, cost: 700, image: '' },
  { id: 'green-leaf-veg-biryani', name: 'Green Leaf Veg Biryani', ad: false, rating: 4.1, min: 20, max: 30, cuisines: 'Biryani, Veg, South Indian', area: 'Patia', veg: true, cost: 280, image: '' },
]


/* ---------- menu (replace with your own data / API) ---------- */
const MENU = [
  { id: 'chicken-dum-biryani', cat: 'Signature Biryanis', name: 'Chicken Dum Biryani', price: 289, veg: false, best: true, art: 'chicken', desc: 'Slow-cooked basmati rice layered with tender chicken, saffron and whole spices, sealed and finished on dum. Served with raita and salan.' },
  { id: 'mutton-hyderabadi-biryani', cat: 'Signature Biryanis', name: 'Mutton Hyderabadi Biryani', price: 389, veg: false, best: true, art: 'mutton', desc: 'Authentic Hyderabadi dum biryani with juicy mutton pieces, fried onions, fresh mint and a saffron-milk finish.' },
  { id: 'egg-biryani', cat: 'Signature Biryanis', name: 'Egg Biryani', price: 219, veg: false, best: false, art: 'egg', desc: 'Fragrant long-grain rice with masala-coated boiled eggs, caramelised onions and a squeeze of lemon.' },
  { id: 'paneer-tikka-biryani', cat: 'Signature Biryanis', name: 'Paneer Tikka Biryani', price: 249, veg: true, best: false, art: 'paneer', desc: 'Smoky paneer tikka cubes folded into aromatic masala rice. Bold, desi and obsession-worthy.' },
  { id: 'veg-dum-biryani', cat: 'Signature Biryanis', name: 'Veg Dum Biryani', price: 219, veg: true, best: false, art: 'veg', desc: 'Garden vegetables and basmati rice cooked on slow dum with saffron, mint and house spices.' },

  { id: 'chicken-65', cat: 'Kebabs & Starters', name: 'Chicken 65', price: 219, veg: false, best: false, emoji: '🍗', desc: 'Crispy, spicy fried chicken tossed with curry leaves and green chilli.' },
  { id: 'paneer-tikka', cat: 'Kebabs & Starters', name: 'Paneer Tikka', price: 229, veg: true, best: true, emoji: '🧀', desc: 'Char-grilled paneer marinated in hung curd and tandoori spices, served with mint chutney.' },
  { id: 'chicken-seekh-kebab', cat: 'Kebabs & Starters', name: 'Chicken Seekh Kebab', price: 249, veg: false, best: false, emoji: '🍢', desc: 'Minced chicken skewers with herbs, grilled in the tandoor until juicy and smoky.' },
  { id: 'mutton-galouti', cat: 'Kebabs & Starters', name: 'Mutton Galouti Kebab', price: 329, veg: false, best: true, emoji: '🥩', desc: 'Melt-in-the-mouth minced mutton patties, Lucknowi style, served with ulte tawe ka paratha.' },

  { id: 'butter-chicken', cat: 'Curries & Breads', name: 'Butter Chicken', price: 299, veg: false, best: true, emoji: '🍛', desc: 'Creamy tomato gravy with soft tandoori chicken pieces and a swirl of butter.' },
  { id: 'dal-makhani', cat: 'Curries & Breads', name: 'Dal Makhani', price: 189, veg: true, best: false, emoji: '🥣', desc: 'Black lentils simmered overnight with butter and cream. Comfort in a bowl.' },
  { id: 'butter-naan', cat: 'Curries & Breads', name: 'Butter Naan', price: 49, veg: true, best: false, emoji: '🫓', desc: 'Soft tandoor-baked bread brushed generously with butter.' },
  { id: 'mirchi-ka-salan', cat: 'Curries & Breads', name: 'Mirchi Ka Salan', price: 129, veg: true, best: false, emoji: '🌶️', desc: 'Tangy peanut-sesame gravy with green chillies, the classic partner of Hyderabadi biryani.' },

  { id: 'gulab-jamun', cat: 'Desserts & Beverages', name: 'Gulab Jamun (2 pcs)', price: 79, veg: true, best: true, emoji: '🍮', desc: 'Warm, syrup-soaked milk dumplings with a hint of cardamom.' },
  { id: 'phirni', cat: 'Desserts & Beverages', name: 'Kesar Phirni', price: 99, veg: true, best: false, emoji: '🍨', desc: 'Chilled ground-rice pudding with saffron and pistachios, set in a clay pot.' },
  { id: 'sweet-lassi', cat: 'Desserts & Beverages', name: 'Sweet Lassi', price: 89, veg: true, best: false, emoji: '🥛', desc: 'Thick, chilled yoghurt drink topped with malai.' },
  { id: 'masala-soda', cat: 'Desserts & Beverages', name: 'Masala Soda', price: 59, veg: true, best: false, emoji: '🥤', desc: 'Fizzy lemon soda with roasted cumin and black salt.' },
]

const CATS = Array.from(new Set(MENU.map((m) => m.cat)))
const PREVIEW = 3 // dishes shown per category before "View full menu"

const OFFERS = [
  { id: 'o1', title: '20% OFF up to ₹100', code: 'BIRYANI20' },
  { id: 'o2', title: 'Free delivery above ₹399', code: 'FREEDEL' },
  { id: 'o3', title: 'Flat ₹75 OFF', code: 'WELCOME75' },
]

const TIMINGS = [
  ['Monday', '11:00 am – 12:00 am'],
  ['Tuesday', '11:00 am – 12:00 am'],
  ['Wednesday', '11:00 am – 12:00 am'],
  ['Thursday', '11:00 am – 12:00 am'],
  ['Friday', '11:00 am – 12:30 am'],
  ['Saturday', '11:00 am – 12:30 am'],
  ['Sunday', '11:00 am – 12:00 am'],
]

/* ---------- helpers ---------- */
const slugify = (s) =>
  String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase())

const hashOf = (s) => Array.from(String(s)).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 100003, 7)

const resolveHotel = (rawId, state) => {
  if (state && state.restaurant) return state.restaurant
  let id = rawId || ''
  try {
    id = decodeURIComponent(id)
  } catch {
    /* keep raw id */
  }
  if (!id) return null
  const key = slugify(id)
  const found = restaurants.find((r) => String(r.id) === id || String(r.id) === key || slugify(r.name) === key)
  if (found) return found
  return {
    id,
    name: titleCase(id.replace(/[-_]+/g, ' ')),
    ad: false,
    rating: 4.2,
    min: 30,
    max: 40,
    cuisines: 'Biryani, North Indian, Chinese',
    area: 'Bhubaneswar',
    veg: false,
    cost: 400,
    image: '',
  }
}

/* ---------- seeded random (so the illustration never changes between renders) ---------- */
const makeRand = (seed) => {
  let s = (seed % 2147483646) + 1
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const GRAIN_COLORS = ['#fff4d9', '#ffe6a3', '#ffd15c', '#f4a62a', '#e98a1d', '#fffaf0', '#cf6a17']

const buildArt = (variant, seed) => {
  const r = makeRand(seed * 977 + 13)

  const grains = Array.from({ length: 340 }, () => {
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 88
    return {
      x: 200 + Math.cos(a) * d,
      y: 150 + Math.sin(a) * d,
      rot: r() * 180,
      c: GRAIN_COLORS[Math.floor(r() * GRAIN_COLORS.length)],
      s: 0.8 + r() * 0.55,
    }
  })

  const count = variant === 'egg' ? 4 : variant === 'paneer' || variant === 'veg' ? 6 : 5
  const pieces = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + r() * 0.7
    const d = 26 + r() * 36
    return { x: 200 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, rot: r() * 360, s: 0.85 + r() * 0.3, i }
  })

  const mint = Array.from({ length: 12 }, () => {
    const a = r() * Math.PI * 2
    const d = 12 + r() * 70
    return { x: 200 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, rot: r() * 360, s: 0.7 + r() * 0.6 }
  })

  const onions = Array.from({ length: 18 }, () => {
    const a = r() * Math.PI * 2
    const d = 8 + r() * 76
    return { x: 200 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, rot: r() * 360, s: 0.7 + r() * 0.7, c: r() > 0.5 ? '#c98a2b' : '#9a5a17' }
  })

  return { grains, pieces, mint, onions }
}

/* ---------- illustrated biryani (shown until you add real photos) ---------- */
const BiryaniArt = ({ variant = 'chicken', seed = 1 }) => {
  const uid = useId().replace(/:/g, '')
  const art = useMemo(() => buildArt(variant, seed), [variant, seed])
  const id = (n) => `${uid}-${n}`

  const renderPiece = (p) => {
    const t = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)}) scale(${p.s.toFixed(2)})`
    if (variant === 'egg') {
      return (
        <g key={p.i} transform={t}>
          <ellipse rx="19" ry="24" fill="#fffaf0" stroke="#e8dcc0" strokeWidth="1.2" />
          <circle r="9.5" fill={`url(#${id('yolk')})`} />
          <circle cx="-3" cy="-3" r="2.6" fill="#fff" opacity=".7" />
        </g>
      )
    }
    if (variant === 'paneer' || variant === 'veg') {
      const kind = variant === 'paneer' ? 0 : p.i % 3
      if (kind === 0) {
        return (
          <g key={p.i} transform={t}>
            <rect x="-14" y="-14" width="28" height="28" rx="5" fill="#fbe9c4" stroke="#e1b868" strokeWidth="1" />
            <rect x="-14" y="-14" width="28" height="28" rx="5" fill="#ef7d2b" opacity=".35" />
            <path d="M-8 -5h9M-6 4h11" stroke="#8a3f12" strokeWidth="2" strokeLinecap="round" opacity=".6" />
          </g>
        )
      }
      if (kind === 1) {
        return (
          <g key={p.i} transform={t}>
            <ellipse rx="17" ry="7" fill="#f08a24" />
            <ellipse cx="-4" cy="-2" rx="9" ry="2.4" fill="#ffc27a" opacity=".6" />
          </g>
        )
      }
      return (
        <g key={p.i} transform={t}>
          <circle cx="-7" cy="0" r="5" fill="#6bb04a" />
          <circle cx="4" cy="-4" r="5" fill="#58a03d" />
          <circle cx="6" cy="6" r="5" fill="#74bd55" />
        </g>
      )
    }
    if (variant === 'mutton') {
      return (
        <g key={p.i} transform={t}>
          <path d="M-23 -4C-21 -19 8 -21 23 -8C31 2 14 17 -6 16C-21 15 -27 6 -23 -4Z" fill={`url(#${id('meat')})`} stroke="#4a210a" strokeWidth="1" />
          <ellipse cx="-5" cy="-6" rx="12" ry="4" fill="#f0a35a" opacity=".4" />
          <circle cx="12" cy="3" r="3" fill="#f3e6cf" opacity=".8" />
        </g>
      )
    }
    return (
      <g key={p.i} transform={t}>
        <ellipse rx="26" ry="16" fill={`url(#${id('meat')})`} stroke="#5a2a0c" strokeWidth="1" />
        <ellipse cx="-6" cy="-5" rx="14" ry="5" fill="#f0a35a" opacity=".45" />
        <path d="M24 -3q10-3 15 2-4 6-15 4z" fill="#f3e6cf" />
        <circle cx="40" cy="0" r="4.2" fill="#f3e6cf" />
      </g>
    )
  }

  return (
    <svg className="ResturantDetailsMain-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id('bg')} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#4a2d1b" />
          <stop offset="0.6" stopColor="#24140c" />
          <stop offset="1" stopColor="#0f0805" />
        </radialGradient>
        <radialGradient id={id('rim')} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#d9a15f" />
          <stop offset="0.45" stopColor="#8f5a2a" />
          <stop offset="1" stopColor="#3b210f" />
        </radialGradient>
        <radialGradient id={id('inner')} cx="50%" cy="50%" r="55%">
          <stop offset="0" stopColor="#2b190d" />
          <stop offset="1" stopColor="#120a05" />
        </radialGradient>
        <radialGradient id={id('rice')} cx="42%" cy="36%" r="68%">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.55" stopColor="#f2b53f" />
          <stop offset="1" stopColor="#c8771a" />
        </radialGradient>
        <linearGradient id={id('meat')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d28a43" />
          <stop offset="1" stopColor="#7a3a12" />
        </linearGradient>
        <radialGradient id={id('yolk')} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#f0a315" />
        </radialGradient>
        <radialGradient id={id('glow')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffb25a" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffb25a" stopOpacity="0" />
        </radialGradient>
        <filter id={id('blur')} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* background + warm glow */}
      <rect width="400" height="300" fill={`url(#${id('bg')})`} />
      <circle cx="200" cy="150" r="190" fill={`url(#${id('glow')})`} />

      {/* spices scattered on the table */}
      <g fill="#6b3a1a" opacity=".85">
        <path transform="translate(52 66) rotate(15)" d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z" />
        <path transform="translate(352 238) rotate(-20)" d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z" />
        <circle cx="90" cy="262" r="5" fill="#7d8a3a" />
        <circle cx="102" cy="270" r="4" fill="#7d8a3a" />
        <circle cx="310" cy="30" r="4" fill="#7d8a3a" />
      </g>

      {/* raita bowl */}
      <g transform="translate(338 62)">
        <circle r="38" fill="#00000055" transform="translate(3 6)" />
        <circle r="36" fill="#efe9de" stroke="#cfc6b4" strokeWidth="1.5" />
        <circle r="28" fill="#fffdf6" />
        <circle cx="-8" cy="-6" r="2.4" fill="#4c9a3a" />
        <circle cx="6" cy="-10" r="2" fill="#4c9a3a" />
        <circle cx="8" cy="6" r="2.4" fill="#4c9a3a" />
        <circle cx="-10" cy="8" r="2" fill="#c0392b" opacity=".7" />
        <circle cx="0" cy="0" r="1.8" fill="#c0392b" opacity=".7" />
      </g>

      {/* lemon wedge */}
      <g transform="translate(62 238) rotate(-22)">
        <path d="M-32 0A32 32 0 0 1 32 0Z" fill="#f4d23d" />
        <path d="M-27 0A27 27 0 0 1 27 0Z" fill="#fff2a0" />
        <path d="M0 0-19-19M0 0 0-27M0 0 19-19" stroke="#fff9d6" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* bowl shadow */}
      <ellipse cx="204" cy="272" rx="118" ry="13" fill="#000" opacity=".55" filter={`url(#${id('blur')})`} />

      {/* handi bowl */}
      <circle cx="200" cy="150" r="121" fill={`url(#${id('rim')})`} />
      <circle cx="200" cy="150" r="121" fill="none" stroke="#f1c488" strokeWidth="1.5" opacity=".5" />
      <circle cx="200" cy="150" r="108" fill={`url(#${id('inner')})`} />

      {/* rice */}
      <circle cx="200" cy="150" r="97" fill={`url(#${id('rice')})`} />
      <g>
        {art.grains.map((g, i) => (
          <ellipse key={i} cx={g.x.toFixed(1)} cy={g.y.toFixed(1)} rx={(6 * g.s).toFixed(1)} ry={(1.7 * g.s).toFixed(1)} fill={g.c} transform={`rotate(${g.rot.toFixed(0)} ${g.x.toFixed(1)} ${g.y.toFixed(1)})`} opacity=".92" />
        ))}
      </g>

      {/* fried onions */}
      <g fill="none" strokeWidth="2.6" strokeLinecap="round">
        {art.onions.map((o, i) => (
          <path key={i} d="M0 0q8-10 18-4 6 4 14-2" stroke={o.c} transform={`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) rotate(${o.rot.toFixed(0)}) scale(${o.s.toFixed(2)})`} opacity=".9" />
        ))}
      </g>

      {/* meat / egg / veg pieces */}
      {art.pieces.map(renderPiece)}

      {/* mint leaves */}
      {art.mint.map((m, i) => (
        <g key={i} transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rot.toFixed(0)}) scale(${m.s.toFixed(2)})`}>
          <path d="M0 0C8-10 20-8 24 0 20 8 8 10 0 0Z" fill="#3f9a3a" />
          <path d="M2 0 20 0" stroke="#7fd06a" strokeWidth="1" />
        </g>
      ))}

      {/* saffron strands */}
      <g stroke="#d6381f" strokeWidth="1.6" strokeLinecap="round">
        <path d="M168 120q6-4 10 2M226 186q5 5 11 1M150 172q7 2 9 8M240 128q6-3 10 3" fill="none" />
      </g>

      {/* soft top light */}
      <ellipse cx="165" cy="95" rx="70" ry="26" fill="#fff" opacity=".1" transform="rotate(-20 165 95)" />
    </svg>
  )
}

/* ---------- plate for non-biryani dishes ---------- */
const DishArt = ({ emoji, seed }) => (
  <span className="ResturantDetailsMain-plate" style={{ '--ResturantDetailsMain-hue': (seed * 41 + 12) % 360 }} aria-hidden="true">
    <span className="ResturantDetailsMain-plate-emoji">{emoji}</span>
  </span>
)

/* ---------- icons ---------- */
const svgProps = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

const StarIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14 5.8 21z" />
  </svg>
)
const ClockIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" {...svgProps}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>)
const PinIcon = ({ size = 20 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...svgProps}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>)
const WalletIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" {...svgProps}><path d="M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z" /><circle cx="16" cy="14" r="1" /></svg>)
const SearchIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" {...svgProps} strokeWidth="2.4"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>)
const ChevronIcon = ({ className }) => (<svg className={className} width="18" height="18" viewBox="0 0 24 24" {...svgProps} strokeWidth="2.6"><path d="m6 9 6 6 6-6" /></svg>)
const HeartIcon = ({ filled }) => (<svg width="20" height="20" viewBox="0 0 24 24" {...svgProps} fill={filled ? 'currentColor' : 'none'}><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.8 3.6 4.5 7 4.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3.4 0 5.3 3.3 4.2 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z" /></svg>)
const CartIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" {...svgProps}><path d="M3 4h2l2.4 11h10.2L20 8H6.2" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg>)
const ArrowIcon = ({ dir = 'right' }) => (<svg width="20" height="20" viewBox="0 0 24 24" {...svgProps} strokeWidth="2.8" style={dir === 'left' ? { transform: 'rotate(180deg)' } : undefined}><path d="m9 5 7 7-7 7" /></svg>)
const ForkIcon = () => (<svg width="22" height="22" viewBox="0 0 24 24" {...svgProps} strokeWidth="2"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M7 7h4M17 3c-2 2-3 5-3 8h3v10" /></svg>)
const DirectionsIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}><path d="M12 3 21 12 12 21 3 12Z" /><path d="M8.5 12.5V11a1.5 1.5 0 0 1 1.5-1.5h5M13 7.5l2.5 2-2.5 2" /></svg>)

const VegMark = ({ veg }) => (
  <span className={`ResturantDetailsMain-mark ${veg ? 'ResturantDetailsMain-mark-veg' : 'ResturantDetailsMain-mark-non'}`} title={veg ? 'Veg' : 'Non-veg'}>
    <span className="ResturantDetailsMain-mark-dot" />
  </span>
)

/* ---------- one dish ---------- */
const Dish = ({ item, index, qty, onAdd, onRemove }) => {
  const [more, setMore] = useState(false)
  const photo = findAsset(item.id)
  const long = item.desc.length > 110

  return (
    <li className="ResturantDetailsMain-dish" style={{ '--ResturantDetailsMain-delay': `${(index % 6) * 50}ms` }}>
      <div className="ResturantDetailsMain-dish-info">
        <div className="ResturantDetailsMain-dish-top">
          <VegMark veg={item.veg} />
          {item.best && <span className="ResturantDetailsMain-best">★ Bestseller</span>}
        </div>
        <h3 className="ResturantDetailsMain-dish-name">{item.name}</h3>
        <p className="ResturantDetailsMain-dish-price">₹{item.price}</p>
        <p className={`ResturantDetailsMain-dish-desc ${more ? 'ResturantDetailsMain-dish-desc-open' : ''}`}>
          {item.desc}
        </p>
        {long && (
          <button type="button" className="ResturantDetailsMain-more" onClick={() => setMore((m) => !m)}>
            {more ? 'less' : 'more'}
          </button>
        )}
      </div>

      <div className="ResturantDetailsMain-dish-side">
        <div className="ResturantDetailsMain-dish-img">
          {photo ? (
            <img className="ResturantDetailsMain-photo" src={photo} alt={item.name} loading="lazy" draggable="false" />
          ) : item.art ? (
            <BiryaniArt variant={item.art} seed={index * 7 + hashOf(item.id) % 50} />
          ) : (
            <DishArt emoji={item.emoji} seed={hashOf(item.id)} />
          )}
        </div>

        {qty === 0 ? (
          <button type="button" className="ResturantDetailsMain-add" onClick={onAdd}>
            ADD
          </button>
        ) : (
          <div className="ResturantDetailsMain-stepper" role="group" aria-label={`Quantity of ${item.name}`}>
            <button type="button" className="ResturantDetailsMain-step" onClick={onRemove} aria-label="Remove one">−</button>
            <span className="ResturantDetailsMain-qty" aria-live="polite">{qty}</span>
            <button type="button" className="ResturantDetailsMain-step" onClick={onAdd} aria-label="Add one">+</button>
          </div>
        )}
      </div>
    </li>
  )
}

/* ======================= main component ======================= */
const ResturantDetailsMain = () => {
  const params = useParams()
  const location = useLocation()
  const rawId = params.id || params.slug || params.hotelId || Object.values(params)[0] || ''
  const hotel = useMemo(() => resolveHotel(rawId, location.state), [rawId, location.state])

  /* ----- gallery ----- */
  const [slide, setSlide] = useState(0)
  const [galleryHover, setGalleryHover] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showHours, setShowHours] = useState(false)

  const gallery = useMemo(() => {
    const base = [
      { variant: 'chicken', seed: 3, label: 'Chicken Dum Biryani' },
      { variant: 'mutton', seed: 8, label: 'Mutton Hyderabadi Biryani' },
      { variant: 'egg', seed: 14, label: 'Egg Biryani' },
      { variant: 'veg', seed: 21, label: 'Veg Dum Biryani' },
    ]
    return base.map((g, i) => ({
      ...g,
      src: i === 0 && hotel && hotel.image ? hotel.image : findAsset(`hero-${i + 1}`),
    }))
  }, [hotel])

  useEffect(() => {
    if (galleryHover) return undefined
    const timer = setInterval(() => setSlide((s) => (s + 1) % gallery.length), 4500)
    return () => clearInterval(timer)
  }, [galleryHover, gallery.length])

  /* ----- menu state ----- */
  const [query, setQuery] = useState('')
  const [vegOn, setVegOn] = useState(false)
  const [nonVegOn, setNonVegOn] = useState(false)
  const [bestOn, setBestOn] = useState(false)
  const [collapsed, setCollapsed] = useState({}) // { category: true }
  const [expanded, setExpanded] = useState({}) // { category: true } => "view full menu"
  const [cart, setCart] = useState({})
  const [menuOpen, setMenuOpen] = useState(false)
  const menuBoxRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    setSlide(0)
    setCart({})
  }, [rawId])

  // close the floating category list on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return undefined
    const onDown = (e) => {
      if (menuBoxRef.current && !menuBoxRef.current.contains(e.target)) setMenuOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const q = query.trim().toLowerCase()
  const filtering = !!q || vegOn !== nonVegOn || bestOn

  const sections = useMemo(() => {
    const ok = (d) => {
      if (q && !`${d.name} ${d.desc}`.toLowerCase().includes(q)) return false
      if (vegOn && !nonVegOn && !d.veg) return false
      if (nonVegOn && !vegOn && d.veg) return false
      if (bestOn && !d.best) return false
      return true
    }
    return CATS.map((cat) => ({ cat, items: MENU.filter((m) => m.cat === cat && ok(m)) })).filter((s) => s.items.length)
  }, [q, vegOn, nonVegOn, bestOn])

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }))
  const remove = (id) =>
    setCart((c) => {
      const next = { ...c }
      if (next[id] > 1) next[id] -= 1
      else delete next[id]
      return next
    })

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)
  const cartTotal = MENU.reduce((sum, m) => sum + (cart[m.id] || 0) * m.price, 0)

  const goToCategory = (cat) => {
    setMenuOpen(false)
    setCollapsed((c) => ({ ...c, [cat]: false }))
    setTimeout(() => {
      const el = document.getElementById(`ResturantDetailsMain-cat-${slugify(cat)}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const goToMenu = () => {
    const el = document.getElementById('ResturantDetailsMain-menu')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const resetFilters = () => {
    setQuery('')
    setVegOn(false)
    setNonVegOn(false)
    setBestOn(false)
  }

  /* ---------- not found ---------- */
  if (!hotel) {
    return (
      <section className="ResturantDetailsMain">
        <div className="ResturantDetailsMain-container ResturantDetailsMain-missing">
          <span className="ResturantDetailsMain-missing-emoji" aria-hidden="true">🍽️</span>
          <h1 className="ResturantDetailsMain-missing-title">Restaurant not found</h1>
          <p className="ResturantDetailsMain-muted">This restaurant may have been removed or the link is wrong.</p>
          <Link to="/restaurant-list" className="ResturantDetailsMain-btn ResturantDetailsMain-btn-primary">Back to restaurants</Link>
        </div>
      </section>
    )
  }

  const h = hashOf(hotel.id)
  const ratingsText = `${(1 + (h % 80) / 10).toFixed(1)}K+`
  const distance = `${(1 + (h % 40) / 10).toFixed(1)} km`
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name} ${hotel.area} Bhubaneswar`)}`
  const cuisineList = hotel.cuisines.split(',').map((c) => c.trim()).filter(Boolean)

  return (
    <section className="ResturantDetailsMain">
      <div className="ResturantDetailsMain-container">
        {/* ---------- breadcrumb ---------- */}
        <nav className="ResturantDetailsMain-crumbs" aria-label="Breadcrumb">
          <Link to="/" className="ResturantDetailsMain-crumb">Home</Link>
          <span className="ResturantDetailsMain-crumb-sep">/</span>
          <Link to="/restaurant-list" className="ResturantDetailsMain-crumb">Bhubaneswar</Link>
          <span className="ResturantDetailsMain-crumb-sep">/</span>
          <span className="ResturantDetailsMain-crumb ResturantDetailsMain-crumb-now" aria-current="page">{hotel.name}</span>
        </nav>

        {/* ================= HERO: image left, details right ================= */}
        <div className="ResturantDetailsMain-hero">
          {/* ---------- left: gallery ---------- */}
          <div
            className="ResturantDetailsMain-gallery"
            onMouseEnter={() => setGalleryHover(true)}
            onMouseLeave={() => setGalleryHover(false)}
          >
            <div className="ResturantDetailsMain-stage">
              {gallery.map((g, i) => (
                <div
                  key={g.label}
                  className={`ResturantDetailsMain-slide ${i === slide ? 'ResturantDetailsMain-slide-on' : ''}`}
                  aria-hidden={i !== slide}
                >
                  {g.src ? (
                    <img className="ResturantDetailsMain-photo" src={g.src} alt={g.label} draggable="false" />
                  ) : (
                    <BiryaniArt variant={g.variant} seed={g.seed} />
                  )}
                </div>
              ))}

              <span className="ResturantDetailsMain-stage-shade" aria-hidden="true" />

              <span className="ResturantDetailsMain-open-pill">
                <span className="ResturantDetailsMain-open-dot" /> Open now
              </span>

              <button
                type="button"
                className={`ResturantDetailsMain-heart ${saved ? 'ResturantDetailsMain-heart-on' : ''}`}
                aria-pressed={saved}
                aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                onClick={() => setSaved((s) => !s)}
              >
                <HeartIcon filled={saved} />
              </button>

              <p className="ResturantDetailsMain-caption">{gallery[slide].label}</p>

              <button type="button" className="ResturantDetailsMain-arrow ResturantDetailsMain-arrow-prev" onClick={() => setSlide((s) => (s - 1 + gallery.length) % gallery.length)} aria-label="Previous photo">
                <ArrowIcon dir="left" />
              </button>
              <button type="button" className="ResturantDetailsMain-arrow ResturantDetailsMain-arrow-next" onClick={() => setSlide((s) => (s + 1) % gallery.length)} aria-label="Next photo">
                <ArrowIcon />
              </button>
            </div>

            <div className="ResturantDetailsMain-thumbs" role="tablist" aria-label="Photos">
              {gallery.map((g, i) => (
                <button
                  type="button"
                  key={g.label}
                  role="tab"
                  aria-selected={i === slide}
                  aria-label={`Show ${g.label}`}
                  className={`ResturantDetailsMain-thumb ${i === slide ? 'ResturantDetailsMain-thumb-on' : ''}`}
                  onClick={() => setSlide(i)}
                >
                  {g.src ? (
                    <img className="ResturantDetailsMain-photo" src={g.src} alt="" draggable="false" />
                  ) : (
                    <BiryaniArt variant={g.variant} seed={g.seed} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* ---------- right: details ---------- */}
          <div className="ResturantDetailsMain-details">
            <div className="ResturantDetailsMain-tags">
              {hotel.ad && <span className="ResturantDetailsMain-ad">Ad</span>}
              <span className="ResturantDetailsMain-tag">{hotel.veg ? 'Pure Veg' : 'Veg & Non-Veg'}</span>
              {hotel.min <= 15 && <span className="ResturantDetailsMain-tag ResturantDetailsMain-tag-fast">⚡ Super fast</span>}
            </div>

            <h1 className="ResturantDetailsMain-title">{hotel.name}</h1>

            <p className="ResturantDetailsMain-rating-row">
              <span className="ResturantDetailsMain-rating">
                <StarIcon /> {hotel.rating}
              </span>
              <span className="ResturantDetailsMain-rating-count">({ratingsText} ratings)</span>
              <span className="ResturantDetailsMain-dot">•</span>
              <span className="ResturantDetailsMain-cost">₹{hotel.cost} for two</span>
            </p>

            <ul className="ResturantDetailsMain-cuisines">
              {cuisineList.map((c) => (
                <li key={c} className="ResturantDetailsMain-cuisine">{c}</li>
              ))}
            </ul>

            <div className="ResturantDetailsMain-hours">
              <button
                type="button"
                className="ResturantDetailsMain-hours-btn"
                aria-expanded={showHours}
                onClick={() => setShowHours((v) => !v)}
              >
                <span className="ResturantDetailsMain-open-text">Open now</span>
                <span className="ResturantDetailsMain-dot">•</span>
                <span className="ResturantDetailsMain-closes">Closes 12:00 am</span>
                <ChevronIcon className={`ResturantDetailsMain-hours-chev ${showHours ? 'ResturantDetailsMain-hours-chev-up' : ''}`} />
              </button>

              <div className={`ResturantDetailsMain-hours-panel ${showHours ? 'ResturantDetailsMain-hours-panel-open' : ''}`}>
                <ul className="ResturantDetailsMain-hours-list">
                  {TIMINGS.map(([day, time]) => (
                    <li key={day} className="ResturantDetailsMain-hours-row">
                      <span>{day}</span>
                      <span>{time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="ResturantDetailsMain-outlet">
              <PinIcon size={18} />
              <b>Outlet</b>
              <span className="ResturantDetailsMain-outlet-area">{hotel.area}</span>
            </p>

            <div className="ResturantDetailsMain-stats">
              <div className="ResturantDetailsMain-stat">
                <span className="ResturantDetailsMain-stat-icon"><ClockIcon /></span>
                <span className="ResturantDetailsMain-stat-value">{hotel.min}-{hotel.max} mins</span>
                <span className="ResturantDetailsMain-stat-label">Delivery time</span>
              </div>
              <div className="ResturantDetailsMain-stat">
                <span className="ResturantDetailsMain-stat-icon"><WalletIcon /></span>
                <span className="ResturantDetailsMain-stat-value">₹{hotel.cost}</span>
                <span className="ResturantDetailsMain-stat-label">For two</span>
              </div>
              <div className="ResturantDetailsMain-stat">
                <span className="ResturantDetailsMain-stat-icon"><PinIcon /></span>
                <span className="ResturantDetailsMain-stat-value">{distance}</span>
                <span className="ResturantDetailsMain-stat-label">Distance</span>
              </div>
            </div>

            <ul className="ResturantDetailsMain-offers">
              {OFFERS.map((o) => (
                <li className="ResturantDetailsMain-offer" key={o.id}>
                  <span className="ResturantDetailsMain-offer-title">{o.title}</span>
                  <span className="ResturantDetailsMain-offer-code">USE {o.code}</span>
                </li>
              ))}
            </ul>

            <div className="ResturantDetailsMain-actions">
              <button type="button" className="ResturantDetailsMain-btn ResturantDetailsMain-btn-primary" onClick={goToMenu}>
                <span>Order Online</span>
                <ArrowIcon />
              </button>
              <a className="ResturantDetailsMain-btn ResturantDetailsMain-btn-ghost" href={mapsUrl} target="_blank" rel="noopener noreferrer">
                <DirectionsIcon />
                <span>Directions</span>
              </a>
            </div>
          </div>
        </div>

        {/* ================= MENU SECTION ================= */}
        <section className="ResturantDetailsMain-menu" id="ResturantDetailsMain-menu" aria-label="Menu">
          <div className="ResturantDetailsMain-menu-head">
            <div>
              <h2 className="ResturantDetailsMain-menu-title">Our Menu</h2>
              <p className="ResturantDetailsMain-menu-sub">Freshly prepared, delivered hot to your door.</p>
            </div>
          </div>

          <label className="ResturantDetailsMain-search">
            <input
              className="ResturantDetailsMain-search-input"
              type="search"
              placeholder="Search for dishes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search for dishes"
            />
            <SearchIcon />
          </label>

          <div className="ResturantDetailsMain-filters">
            <button
              type="button"
              className={`ResturantDetailsMain-fchip ${vegOn ? 'ResturantDetailsMain-fchip-on ResturantDetailsMain-fchip-veg' : ''}`}
              aria-pressed={vegOn}
              onClick={() => setVegOn((v) => !v)}
            >
              <VegMark veg />
              <span>Veg</span>
            </button>
            <button
              type="button"
              className={`ResturantDetailsMain-fchip ${nonVegOn ? 'ResturantDetailsMain-fchip-on ResturantDetailsMain-fchip-non' : ''}`}
              aria-pressed={nonVegOn}
              onClick={() => setNonVegOn((v) => !v)}
            >
              <VegMark veg={false} />
              <span>Non-veg</span>
            </button>
            <button
              type="button"
              className={`ResturantDetailsMain-fchip ${bestOn ? 'ResturantDetailsMain-fchip-on ResturantDetailsMain-fchip-best' : ''}`}
              aria-pressed={bestOn}
              onClick={() => setBestOn((v) => !v)}
            >
              <span>★ Bestseller</span>
            </button>
          </div>

          {sections.length === 0 && (
            <div className="ResturantDetailsMain-empty">
              <span className="ResturantDetailsMain-missing-emoji" aria-hidden="true">🔍</span>
              <h3 className="ResturantDetailsMain-empty-title">No dishes found</h3>
              <p className="ResturantDetailsMain-muted">Try another word or clear the filters.</p>
              <button type="button" className="ResturantDetailsMain-btn ResturantDetailsMain-btn-primary" onClick={resetFilters}>Clear filters</button>
            </div>
          )}

          {sections.map(({ cat, items }) => {
            const isCollapsed = !!collapsed[cat]
            const shown = filtering || expanded[cat] ? items : items.slice(0, PREVIEW)
            const hasMore = !filtering && items.length > PREVIEW

            return (
              <div className="ResturantDetailsMain-cat" key={cat} id={`ResturantDetailsMain-cat-${slugify(cat)}`}>
                <button
                  type="button"
                  className="ResturantDetailsMain-cat-head"
                  aria-expanded={!isCollapsed}
                  onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))}
                >
                  <span className="ResturantDetailsMain-cat-title">
                    {cat} <span className="ResturantDetailsMain-cat-count">({items.length})</span>
                  </span>
                  <ChevronIcon className={`ResturantDetailsMain-cat-chev ${isCollapsed ? '' : 'ResturantDetailsMain-cat-chev-up'}`} />
                </button>

                <div className={`ResturantDetailsMain-cat-body ${isCollapsed ? 'ResturantDetailsMain-cat-body-closed' : ''}`}>
                  <div className="ResturantDetailsMain-cat-inner">
                    <ul className="ResturantDetailsMain-list">
                      {shown.map((item, i) => (
                        <Dish
                          key={item.id}
                          item={item}
                          index={i}
                          qty={cart[item.id] || 0}
                          onAdd={() => add(item.id)}
                          onRemove={() => remove(item.id)}
                        />
                      ))}
                    </ul>

                    {hasMore && (
                      <button
                        type="button"
                        className="ResturantDetailsMain-viewall"
                        onClick={() => setExpanded((e) => ({ ...e, [cat]: !e[cat] }))}
                      >
                        <span>{expanded[cat] ? 'Show less' : 'View full menu'}</span>
                        <ChevronIcon className={expanded[cat] ? 'ResturantDetailsMain-viewall-up' : ''} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </section>
      </div>

      {/* ---------- floating MENU button ---------- */}
      <div ref={menuBoxRef} className={`ResturantDetailsMain-fab ${cartCount > 0 ? 'ResturantDetailsMain-fab-up' : ''}`}>
        <div className={`ResturantDetailsMain-fab-panel ${menuOpen ? 'ResturantDetailsMain-fab-panel-open' : ''}`} aria-hidden={!menuOpen}>
          <p className="ResturantDetailsMain-fab-title">Jump to</p>
          <ul className="ResturantDetailsMain-fab-list">
            {CATS.map((cat) => (
              <li key={cat}>
                <button type="button" tabIndex={menuOpen ? 0 : -1} className="ResturantDetailsMain-fab-item" onClick={() => goToCategory(cat)}>
                  <span>{cat}</span>
                  <span className="ResturantDetailsMain-fab-count">{MENU.filter((m) => m.cat === cat).length}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          className="ResturantDetailsMain-fab-btn"
          aria-expanded={menuOpen}
          aria-label="Browse menu categories"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <ForkIcon />
          <span className="ResturantDetailsMain-fab-text">MENU</span>
        </button>
      </div>

      {/* ---------- sticky cart bar ---------- */}
      {cartCount > 0 && (
        <div className="ResturantDetailsMain-cartbar">
          <div className="ResturantDetailsMain-cartbar-inner">
            <span className="ResturantDetailsMain-cartbar-info">
              <CartIcon />
              <b>{cartCount} item{cartCount > 1 ? 's' : ''}</b>
              <span className="ResturantDetailsMain-cartbar-total">₹{cartTotal}</span>
            </span>
            <Link to="/cart" className="ResturantDetailsMain-cartbar-btn">View Cart</Link>
          </div>
        </div>
      )}
    </section>
  )
}

export default ResturantDetailsMain