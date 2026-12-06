import React, { useEffect, useRef } from "react";
import logo from "../../assets/footer.png"; // change to your logo path
import "./Loader.css";

const FOODS = ["🍔", "🍕", "🍗", "🍟", "🥤", "🌮"];

const Loader = ({ duration = 1500, onFinish }) => {
  const finishRef = useRef(onFinish);
  const percentRef = useRef(null);

  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  // Close the loader after the given duration
  useEffect(() => {
    const timer = setTimeout(() => finishRef.current?.(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  // Smooth 0 to 100 counter, updated without re-rendering the component
  useEffect(() => {
    let frame;
    const start = performance.now();

    const update = (now) => {
      const time = Math.min(Math.max((now - start) / (duration * 0.8), 0), 1);
      const eased = -(Math.cos(Math.PI * time) - 1) / 2;

      if (percentRef.current) {
        percentRef.current.textContent = `${Math.round(eased * 100)}%`;
      }
      if (time < 1) frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [duration]);

  // Hide the page scrollbar while loading
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";

    return () => {
      root.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className="Loader"
      role="status"
      aria-label="Loading"
      style={{ "--Loader-duration": `${duration}ms` }}
    >
      <div className="Loader__foods" aria-hidden="true">
        {FOODS.map((food, index) => (
          <span key={food} className={`Loader__food Loader__food--${index + 1}`}>
            {food}
          </span>
        ))}
      </div>

      <div className="Loader__content">
        <div className="Loader__stage">
          <span className="Loader__ring Loader__ring--outer" />
          <span className="Loader__ring Loader__ring--inner" />
          <span className="Loader__glow" />

          <div className="Loader__circle">
            <img className="Loader__logo" src={logo} alt="UNT food delivery" />
            <span className="Loader__shine" />
          </div>

          <span className="Loader__orbit">
            <span className="Loader__spark" />
          </span>
        </div>

        <div className="Loader__road">
          <div className="Loader__track">
            <span className="Loader__fill" />
          </div>

          <div className="Loader__mover" aria-hidden="true">
            <div className="Loader__rider">
              <svg className="Loader__scooter" viewBox="0 0 72 48">
                <path className="Loader__speed" d="M-18 18H-2M-24 27H-4M-14 36H0" />
                <rect className="Loader__box" x="4" y="9" width="21" height="18" rx="4" />
                <path className="Loader__body" d="M8 35c1-8 9-9 17-7l7 5h14l7-18h6l-3 8c6 3 8 8 8 13H52l-4 2H8z" />
                <path className="Loader__driver" d="M30 12l9 2 9 8 8-1v4l-10 2-6-5-3 7 8 3v6h-5v-3l-11-4z" />
                <circle className="Loader__helmet" cx="37" cy="7" r="6" />
                <g className="Loader__wheel">
                  <circle cx="17" cy="39" r="6.5" />
                  <path d="M17 34v10M12 39h10" />
                </g>
                <g className="Loader__wheel">
                  <circle cx="58" cy="39" r="6.5" />
                  <path d="M58 34v10M53 39h10" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        <div className="Loader__info">
          <p className="Loader__text">
            Delivering <span className="Loader__highlight">Deliciousness...</span>
          </p>
          <span ref={percentRef} className="Loader__percent" aria-hidden="true">
            0%
          </span>
        </div>
      </div>
    </div>
  );
};

export default Loader;