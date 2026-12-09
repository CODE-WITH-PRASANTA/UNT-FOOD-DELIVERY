import React, { useState } from 'react'
import './FoodDetailsTwo.css'
import foodImg from '../../assets/delicious-1.png'
import place1 from '../../assets/delicious-9.png'
import place2 from '../../assets/delicious-8.png'
import place3 from '../../assets/delicious-7.png'
import place4 from '../../assets/delicious-6.png'
import place5 from '../../assets/delicious-5.png'
import place6 from '../../assets/delicious-3.png'

const related = [
  { id: 1, name: 'Hotel La Festa', rating: '4.0', time: '35-45 mins', cuisine: 'Indian, Mughlai, Biryani', area: 'Old BBSR', image: place1 },
  { id: 2, name: 'Hygienic Odisha Hotel', rating: '3.6', time: '55-65 mins', cuisine: 'Biryani, Thalis, Indian', area: 'Old BBSR', image: place2 },
  { id: 3, name: 'Hotel Shirose', rating: '4.4', time: '25-30 mins', cuisine: 'Indian, Chinese, Tandoor', area: 'BJB Nagar', image: place3 },
  { id: 4, name: 'Venus Inn', rating: '4.4', time: '30-40 mins', cuisine: 'South Indian, Indian', area: 'Bapuji Nagar', image: place4 },
  { id: 5, name: 'Bhoj Cloud Kitchen', rating: '4.4', time: '45-55 mins', cuisine: 'North Indian, Thalis', area: 'Srikhetra Vihar', image: place5 },
  { id: 6, name: 'Spice Garden', rating: '4.2', time: '30-40 mins', cuisine: 'Chinese, Biryani, Indian', area: 'Saheed Nagar', image: place6 },
]

const about = [
  {
    title: 'Best-selling dishes at Hotel Tazz Odisha',
    text: 'Hotel Tazz Odisha is a popular place in Old BBSR, Bhubaneswar, known for biryani and Chinese dishes. Orders are freshly prepared, with generous portions and full flavour.',
  },
  { title: 'Chicken Biryani', text: 'Marinated chicken cooked with fragrant basmati rice, mint and fried onions, served hot.' },
  { title: 'Veg Biryani', text: 'Basmati rice layered with spiced vegetables and herbs, a good choice for a meat-free meal.' },
  { title: 'Prawn Biryani', text: 'Juicy spiced prawns cooked with rice, coriander and caramelised onions.' },
]

const faqs = [
  { q: 'Does Hotel Tazz Odisha deliver in Bhubaneswar?', a: 'Yes. You can order your favourite dishes online and get them delivered to your door in about 30-40 minutes.' },
  { q: 'What is Hotel Tazz Odisha known for?', a: 'It is known for flavourful biryani, Chinese dishes and generous portions at pocket-friendly prices.' },
  { q: 'What are the most popular dishes?', a: 'Chicken Biryani, Mutton Biryani and Prawn Biryani are the most ordered dishes.' },
  { q: 'Does Hotel Tazz Odisha offer vegetarian options?', a: 'Yes. The menu has vegetarian dishes such as Veg Biryani, and you can use the Veg filter to see them.' },
  { q: 'How can I order online?', a: 'Choose your dishes, tap ADD, check your cart and place the order.' },
]

const disclaimer = [
  'All prices are set directly by the restaurant.',
  'Nutritional information is indicative and may vary with ingredients and portion size.',
  'An average active adult needs about 2,000 kcal of energy per day, but needs may vary.',
]

const searches = [
  { title: 'Popular restaurants near Old BBSR', items: ['Burger King', 'Jugaad Jn', 'Venus Inn Restaurant', 'Reyna’s Kitchen', 'Biriyani Box', 'Hotel Lotus', 'ODIA THALI Restaurant', 'Burger Bar', 'Afiya Delight', 'Hotel Shirose', 'Oberai Bakers & Cafe', 'GreenChillyz', 'KFC'] },
  { title: 'Popular restaurants in Bhubaneswar', items: ['Rolls On Wheels', 'Garam Masala', 'Hotel Maharaja', 'Bikkgane Biryani', 'Hotel Priya', 'La Pino’z Pizza', 'Priya Restaurant', 'The Treat Restaurant', 'Chapan Bhog', 'Scholars'] },
  { title: 'City hub page', items: ['Bangalore', 'Hyderabad', 'Mumbai', 'Chennai', 'Delhi', 'Pune', 'Kolkata', 'Gurgaon', 'Noida', 'Kochi', 'Ahmedabad', 'Chandigarh', 'Jaipur', 'Lucknow', 'Surat'] },
  { title: 'Popular dish restaurants in Bhubaneswar', items: ['Biryani', 'Burger', 'Roll', 'Pizza', 'Curry', 'Noodles', 'Fried rice', 'Thali', 'Dosa', 'Momos', 'Paratha', 'Sandwich', 'Idli', 'Chowmein', 'Pasta', 'Shawarma'] },
]

const VISIBLE_LINKS = 8

const FoodDetailsTwo = () => {
  const [aboutOpen, setAboutOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [expanded, setExpanded] = useState({})

  return (
    <section className="FoodDetailsTwo">
      <div className="FoodDetailsTwo-wrap">
        <h2 className="FoodDetailsTwo-heading">Related to Hotel Tazz Odisha</h2>
        <div className="FoodDetailsTwo-related">
          {related.map((item) => (
            <article className="FoodDetailsTwo-place" key={item.id}>
              <img src={item.image} alt={item.name} className="FoodDetailsTwo-placeImage" />
              <h3 className="FoodDetailsTwo-placeName">{item.name}</h3>
              <p className="FoodDetailsTwo-placeMeta">
                <span className="FoodDetailsTwo-rating">★ {item.rating}</span> {item.time}
              </p>
              <p className="FoodDetailsTwo-placeText">{item.cuisine}</p>
              <p className="FoodDetailsTwo-placeText">{item.area}</p>
            </article>
          ))}
        </div>

        <h2 className="FoodDetailsTwo-heading">About Hotel Tazz Odisha</h2>
        <div className="FoodDetailsTwo-about">
          <img src={foodImg} alt="Hotel Tazz Odisha" className="FoodDetailsTwo-aboutImage" />
          <div className="FoodDetailsTwo-aboutBody">
          {(aboutOpen ? about : about.slice(0, 1)).map((item) => (
            <div key={item.title}>
              <h3 className="FoodDetailsTwo-aboutTitle">{item.title}</h3>
              <p className="FoodDetailsTwo-text">{item.text}</p>
            </div>
          ))}
          <button type="button" className="FoodDetailsTwo-more" onClick={() => setAboutOpen(!aboutOpen)} aria-expanded={aboutOpen}>
            {aboutOpen ? 'See less' : 'See more'}
          </button>
          </div>
        </div>

        <h2 className="FoodDetailsTwo-heading">FAQs about Hotel Tazz Odisha</h2>
        <div className="FoodDetailsTwo-faqs">
          {faqs.map((item, index) => {
            const open = openFaq === index
            return (
              <div className={`FoodDetailsTwo-faq ${open ? 'FoodDetailsTwo-faqOpen' : ''}`} key={item.q}>
                <button
                  type="button"
                  className="FoodDetailsTwo-question"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : index)}
                >
                  {item.q}
                  <span className="FoodDetailsTwo-chevron" aria-hidden="true" />
                </button>
                {open && <p className="FoodDetailsTwo-answer">{item.a}</p>}
              </div>
            )
          })}
        </div>

        <div className="FoodDetailsTwo-info">
          <div className="FoodDetailsTwo-box">
            <h2 className="FoodDetailsTwo-heading FoodDetailsTwo-headingSmall">Disclaimer</h2>
            <ul className="FoodDetailsTwo-list">
              {disclaimer.map((line) => (
                <li className="FoodDetailsTwo-item" key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="FoodDetailsTwo-box">
            <h2 className="FoodDetailsTwo-heading FoodDetailsTwo-headingSmall">Hotel Tazz Odisha</h2>
            <p className="FoodDetailsTwo-text">Old BBSR</p>
            <p className="FoodDetailsTwo-text">
              Plot No 126/A, Ashok Nagar, Janpath, Ward 41, Bhubaneswar Municipal Corporation, Odisha - 751009
            </p>
            <p className="FoodDetailsTwo-license">FSSAI License No. 12025033000399</p>
          </div>
        </div>

        <h2 className="FoodDetailsTwo-heading">Popular searches</h2>
        <div className="FoodDetailsTwo-searches">
          {searches.map((group) => {
            const open = expanded[group.title]
            const links = open ? group.items : group.items.slice(0, VISIBLE_LINKS)
            return (
              <div className="FoodDetailsTwo-group" key={group.title}>
                <h3 className="FoodDetailsTwo-groupTitle">{group.title}</h3>
                <div className="FoodDetailsTwo-links">
                  {links.map((name) => (
                    <a href="#" className="FoodDetailsTwo-link" key={name} onClick={(e) => e.preventDefault()}>
                      {name}
                    </a>
                  ))}
                </div>
                {group.items.length > VISIBLE_LINKS && (
                  <button
                    type="button"
                    className="FoodDetailsTwo-more"
                    aria-expanded={!!open}
                    onClick={() => setExpanded({ ...expanded, [group.title]: !open })}
                  >
                    {open ? 'See less' : 'See more'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default FoodDetailsTwo