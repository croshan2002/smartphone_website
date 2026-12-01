import Experience from '@/components/Experience'
import { SITE_URL, BRAND, PRODUCT, SPECS, FAQ, SWITCH_STEPS, STORAGE, FINISHES, LAST_UPDATED } from '@/lib/content'

// Structured data for search engines and AI assistants, built from lib/content.js.
function jsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: BRAND.name,
        legalName: BRAND.legalName,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
        email: BRAND.email,
        address: { '@type': 'PostalAddress', addressLocality: BRAND.city, addressCountry: BRAND.country },
      },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: `${BRAND.name} ${PRODUCT.name}`, publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'en-IN' },
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${PRODUCT.name}: ${PRODUCT.tagline}`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#product` },
        dateModified: LAST_UPDATED,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'ProductGroup',
        '@id': `${SITE_URL}/#product`,
        name: PRODUCT.name,
        productGroupID: PRODUCT.sku,
        description: PRODUCT.summary,
        image: [`${SITE_URL}/opengraph-image`],
        brand: { '@id': `${SITE_URL}/#organization` },
        category: 'Smartphone',
        variesBy: ['https://schema.org/color', 'https://schema.org/size'],
        additionalProperty: SPECS.map((s) => ({ '@type': 'PropertyValue', name: s.name, value: s.value, description: s.note })),
        hasVariant: STORAGE.flatMap((st) =>
          FINISHES.map((f) => ({
            '@type': 'Product',
            name: `${PRODUCT.name} ${st.label} ${f.name}`,
            sku: `${PRODUCT.sku}-${st.id}-${f.id}`,
            color: f.name,
            size: st.label,
            offers: {
              '@type': 'Offer',
              url: `${SITE_URL}/#buy`,
              price: st.price,
              priceCurrency: PRODUCT.currency,
              availability: 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
              seller: { '@id': `${SITE_URL}/#organization` },
            },
          }))
        ),
      },
      {
        '@type': 'HowTo',
        '@id': `${SITE_URL}/#switch`,
        name: `How to move to the ${PRODUCT.name} from your old phone`,
        totalTime: 'PT20M',
        step: SWITCH_STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  }
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <Experience />
    </>
  )
}
