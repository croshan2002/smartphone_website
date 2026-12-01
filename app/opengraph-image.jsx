import { ImageResponse } from 'next/og'
import { PRODUCT, BRAND } from '@/lib/content'

export const alt = `${PRODUCT.name}: ${PRODUCT.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 80, background: 'linear-gradient(135deg, #121119 0%, #262245 100%)', color: '#eeedf5', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 640 }}>
          <div style={{ fontSize: 30, letterSpacing: 10, opacity: 0.7 }}>{BRAND.name}</div>
          <div style={{ fontSize: 140, fontWeight: 800, lineHeight: 1, marginTop: 20 }}>{PRODUCT.name}</div>
          <div style={{ fontSize: 36, marginTop: 24, color: '#b7b4d6' }}>{PRODUCT.tagline}</div>
        </div>
        <div style={{ display: 'flex', width: 250, height: 500, borderRadius: 44, background: '#b9b5ab', padding: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', borderRadius: 38, background: 'linear-gradient(170deg, #7d8bff, #2b2560 70%)' }}>
            <div style={{ fontSize: 72, fontWeight: 300 }}>9:41</div>
          </div>
        </div>
      </div>
    ),
    size
  )
}
