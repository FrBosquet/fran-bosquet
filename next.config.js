/* eslint-disable no-console */
const chokidar = require('chokidar')
const { exec } = require('child_process')
const { PHASE_DEVELOPMENT_SERVER } = require('next/constants')

const watchImages = () => {
  // The config can be evaluated more than once per process
  if (globalThis.__imagesWatcher) return
  globalThis.__imagesWatcher = true

  console.log('Running in dev mode. Watching images')

  chokidar
    .watch('public/images/*.(jpg|JPG|jpeg|JPEG|png|PNG)', {
      persistent: true
    })
    .on('add', () => {
      console.log('Image added. Regenerating images')

      exec('pnpm images')
    })
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['tsx', 'ts', 'mdx'],
  experimental: {
    mdxRs: true
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/',
          destination: '/en',
          has: [
            {
              type: 'host',
              value: 'www.en.franbosquet.com'
            }
          ]
        },
        {
          source: '/posts/:path',
          destination: '/en/posts/:path',
          has: [
            {
              type: 'host',
              value: 'www.en.franbosquet.com'
            }
          ]
        }
      ]
    }
  }
}

const withMDX = require('@next/mdx')()

module.exports = (phase) => {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return withMDX(nextConfig)

  watchImages()

  return withMDX({
    ...nextConfig,
    turbopack: {
      rules: {
        // Refresh the page when a post changes
        '**/lib/posts.ts': {
          loaders: ['./scripts/posts-dependency-loader.js']
        }
      }
    }
  })
}
