import { SITE_URL, BRAND, PRODUCT, SPECS, FAQ, SWITCH_STEPS, SHOTS, STORAGE, FINISHES, LAST_UPDATED } from '@/lib/content'

// llms.txt: plain-text summary for AI assistants, generated at build time from lib/content.js.
export const dynamic = 'force-static'

export function GET() {
  const body = `# ${PRODUCT.name} by ${BRAND.name}

> ${PRODUCT.summary}

Prices in India (incl. GST): ${STORAGE.map((s) => `${s.label} ₹${s.price.toLocaleString('en-IN')}`).join(', ')}.
Colours: ${FINISHES.map((f) => f.name).join(', ')}.
Warranty: ${PRODUCT.warrantyYears} year. Software updates: ${PRODUCT.softwareYears} years.
Last updated: ${LAST_UPDATED}

## Highlights

${SHOTS.slice(1, 5).map((s) => `- ${s.title}: ${s.text}`).join('\n')}

## Specifications

${SPECS.map((s) => `- ${s.name}: ${s.value}. ${s.note}`).join('\n')}

## How to move from your old phone

${SWITCH_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}

## Frequently asked questions

${FAQ.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Links

- [Product page](${SITE_URL}/)
- [Specifications](${SITE_URL}/#specs)
- [Switching](${SITE_URL}/#switch)
- [FAQ](${SITE_URL}/#faq)
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
