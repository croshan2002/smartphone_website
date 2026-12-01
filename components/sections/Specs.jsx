import { PRODUCT, SPECS } from '@/lib/content'

export default function Specs() {
  return (
    <section id="specs" className="band" aria-labelledby="specs-title">
      <h2 id="specs-title" className="h2">
        {PRODUCT.name} tech specs
      </h2>
      <dl className="specs">
        {SPECS.map((s) => (
          <div key={s.name} className="spec">
            <dt>{s.name}</dt>
            <dd>
              <strong>{s.value}</strong>
              <span className="spec__note">{s.note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
