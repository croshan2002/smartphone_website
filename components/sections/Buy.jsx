'use client'

import { useEffect, useRef, useState } from 'react'
import { PRODUCT, STORAGE, FINISHES } from '@/lib/content'

const inr = (n) => '₹' + n.toLocaleString('en-IN')

export default function Buy({ finish, setFinish }) {
  const [storage, setStorage] = useState(STORAGE[1])
  const [added, setAdded] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <section id="buy" className="band buy" aria-labelledby="buy-title">
      <div>
        <h2 id="buy-title" className="h2">
          Buy the {PRODUCT.name}
        </h2>
        <ul className="buy__notes">
          <li>65 W charger, cable and clear case in the box</li>
          <li>{PRODUCT.warrantyYears}-year warranty, {PRODUCT.softwareYears} years of updates</li>
          <li>Free delivery across India; prices include GST</li>
        </ul>
      </div>
      <div className="buy__form">
        <fieldset>
          <legend>Storage</legend>
          <div className="choices">
            {STORAGE.map((s) => (
              <label key={s.id} className={`choice ${storage.id === s.id ? 'on' : ''}`}>
                <input type="radio" name="storage" checked={storage.id === s.id} onChange={() => setStorage(s)} />
                <strong>{s.label}</strong>
                <span>{inr(s.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Colour: {finish.name}</legend>
          <div className="swatches">
            {FINISHES.map((f) => (
              <label key={f.id} className={`swatch ${finish.id === f.id ? 'on' : ''}`} title={f.name}>
                <input type="radio" name="finish" checked={finish.id === f.id} onChange={() => setFinish(f)} aria-label={f.name} />
                <span style={{ background: f.hex }} />
              </label>
            ))}
          </div>
        </fieldset>
        <button
          className="btn btn--accent btn--wide"
          onClick={() => {
            setAdded(true)
            clearTimeout(timer.current)
            timer.current = setTimeout(() => setAdded(false), 2600)
          }}
        >
          Add to cart, {inr(storage.price)}
        </button>
        <p className="buy__status" role="status">
          {added ? `Added: ${PRODUCT.name}, ${storage.label}, ${finish.name}.` : ''}
        </p>
      </div>
    </section>
  )
}
