export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/watchlist/:path*',
    '/search/:path*',
    '/stock/:path*',
    '/heatmap/:path*',
    '/ipo/:path*',
    '/compare/:path*',
  ],
}