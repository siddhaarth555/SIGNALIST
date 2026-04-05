import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'

interface Props {
  userName?: string
  ticker?: string
  companyName?: string
  condition?: 'above' | 'below'
  targetPrice?: number
  currentPrice?: number
}

export default function PriceAlertEmail({
  userName = 'Investor',
  ticker = 'AAPL',
  companyName = 'Apple Inc',
  condition = 'above',
  targetPrice = 230,
  currentPrice = 233.98,
}: Props) {
  const isAbove = condition === 'above'
  const color = isAbove ? '#00d084' : '#ff4757'
  const label = isAbove ? 'Price Above Reached' : 'Price Below Hit'

  return (
    <Html>
      <Head />
      <Preview>🚨 [{ticker}] just hit your alert</Preview>
      <Body style={{ backgroundColor: '#0a0a0a', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: '40px 24px' }}>
          <Section style={{ backgroundColor: '#111111', borderRadius: 16, padding: 32, border: '1px solid #222' }}>
            <div style={{ backgroundColor: color, borderRadius: 8, padding: '8px 16px', display: 'inline-block', marginBottom: 16 }}>
              <Text style={{ color: '#000', fontWeight: 700, fontSize: 13, margin: 0 }}>{label}</Text>
            </div>

            <Heading style={{ color: '#fff', fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>
              {ticker} – {companyName}
            </Heading>
            <Text style={{ color: '#888', fontSize: 14, margin: '0 0 24px' }}>
              Current Price: <strong style={{ color }}>${currentPrice?.toFixed(2)}</strong>
            </Text>

            <Section style={{ backgroundColor: '#1a1a1a', borderRadius: 12, padding: 16, marginBottom: 24 }}>
              <Text style={{ color: '#888', fontSize: 12, margin: '0 0 8px' }}>Alert Details</Text>
              {[
                ['Stock', `${companyName} (${ticker})`],
                ['Direction', condition === 'above' ? 'Price rose above target' : 'Price fell below target'],
                ['Target Price', `$${targetPrice?.toFixed(2)}`],
                ['Current Price', `$${currentPrice?.toFixed(2)}`],
                ['Change', `${isAbove ? '+' : ''}${((currentPrice! - targetPrice!) / targetPrice! * 100).toFixed(2)}%`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: '#888', fontSize: 13, margin: 0 }}>{k}</Text>
                  <Text style={{ color: '#fff', fontSize: 13, margin: 0, fontWeight: 600 }}>{v}</Text>
                </div>
              ))}
            </Section>

            <Button
              href={`${process.env.NEXTAUTH_URL}/stock/${ticker}`}
              style={{
                backgroundColor: '#F5C518', color: '#000', fontWeight: 700,
                padding: '12px 24px', borderRadius: 12, fontSize: 14, display: 'inline-block',
              }}
            >
              View {ticker} Dashboard
            </Button>
          </Section>
          <Hr style={{ borderColor: '#222', margin: '24px 0' }} />
          <Text style={{ color: '#555', fontSize: 12, textAlign: 'center' }}>
            © {new Date().getFullYear()} Signalist ·{' '}
            <a href="#" style={{ color: '#888' }}>Unsubscribe</a> · <a href="#" style={{ color: '#888' }}>Opt Out</a>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
