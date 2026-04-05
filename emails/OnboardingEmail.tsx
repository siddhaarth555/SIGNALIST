import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'

interface Props {
  userName?: string
}

export default function OnboardingEmail({ userName = 'Investor' }: Props) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to Signalist 🚀 Your investing journey starts here</Preview>
      <Body style={{ backgroundColor: '#0a0a0a', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: '40px 24px' }}>
          <Section style={{ backgroundColor: '#111111', borderRadius: 16, padding: 32, border: '1px solid #222' }}>
            <Heading style={{ color: '#F5C518', fontSize: 24, fontWeight: 700, margin: '0 0 8px' }}>
              Welcome to Signalist 🚀
            </Heading>
            <Text style={{ color: '#888', fontSize: 14, margin: '0 0 24px' }}>
              Hi {userName}, your smarter investing journey starts here.
            </Text>
            <Text style={{ color: '#fff', fontSize: 15, lineHeight: 1.7 }}>
              Thanks for joining Signalist! You can now:
            </Text>
            <ul style={{ color: '#888', fontSize: 14, lineHeight: 2 }}>
              <li>Build your watchlist with any US stock</li>
              <li>Set price and volume alerts</li>
              <li>Explore your dashboard for market news</li>
              <li>Get email alerts when your price targets are hit</li>
            </ul>
            <Button
              href={process.env.NEXTAUTH_URL + '/dashboard'}
              style={{
                backgroundColor: '#F5C518', color: '#000', fontWeight: 700,
                padding: '12px 24px', borderRadius: 12, fontSize: 14, display: 'inline-block',
              }}
            >
              Go to Dashboard
            </Button>
          </Section>
          <Hr style={{ borderColor: '#222', margin: '24px 0' }} />
          <Text style={{ color: '#555', fontSize: 12, textAlign: 'center' }}>
            © {new Date().getFullYear()} Signalist. You're receiving this because you signed up.{' '}
            <a href="#" style={{ color: '#888' }}>Unsubscribe</a> · <a href="#" style={{ color: '#888' }}>Opt Out</a>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
