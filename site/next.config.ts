import type { NextConfig } from 'next'

// Every page of hob.chat moves to the GitHub project for good.
const config: NextConfig = {
  async redirects() {
    return [{ source: '/:path*', destination: 'https://github.com/FrigadeHQ/wainscot', permanent: true }]
  },
}
export default config
