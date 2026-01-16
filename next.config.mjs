/** @type {import('next').NextConfig} */
import nextPWA from 'next-pwa'
import runtimeCaching from 'next-pwa/cache.js'

const withPWA = nextPWA({
  dest: 'public',
  runtimeCaching,
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
})

const nextConfig = {
  reactStrictMode: true,

  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    unoptimized: true,
  },
}

export default withPWA(nextConfig)
