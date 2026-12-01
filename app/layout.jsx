import './globals.css'
import { SITE_URL, BRAND, PRODUCT } from '@/lib/content'

const title = `${PRODUCT.name}: titanium phone with 5× periscope camera | ${BRAND.name}`
const description =
  'ONDA 3: 6.3-inch 120 Hz LTPO OLED at 3,000 nits, 50 MP camera with 5× periscope zoom, titanium frame, 5,000 mAh two-day battery, 65 W charging, 6 years of updates. From ₹69,999 in India.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${BRAND.name}` },
  description,
  applicationName: BRAND.name,
  keywords: ['ONDA 3', 'periscope zoom phone', 'titanium smartphone', '120Hz LTPO phone', '5000mAh phone', 'smartphone India'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: BRAND.name, title, description, locale: 'en_IN' },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  category: 'Electronics',
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f1f2f6' },
    { media: '(prefers-color-scheme: dark)', color: '#121119' },
  ],
}

// Before first paint: saved theme or the system one, so there is no flash.
const themeScript = `(function(){var t;try{t=localStorage.getItem('onda-theme')}catch(e){}
if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
document.documentElement.dataset.theme=t;})()`

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
