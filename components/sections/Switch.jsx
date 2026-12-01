import { PRODUCT, SWITCH_STEPS } from '@/lib/content'

export default function Switch() {
  return (
    <section id="switch" className="band" aria-labelledby="switch-title">
      <div>
        <h2 id="switch-title" className="h2">
          Moving to the {PRODUCT.name} from your old phone
        </h2>
        <p className="band__lead">Works from Android and iPhone. Your WhatsApp chats come too.</p>
      </div>
      <ol className="steps">
        {SWITCH_STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="steps__n" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
