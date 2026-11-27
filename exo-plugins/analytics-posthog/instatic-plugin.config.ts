import { definePlugin, permissions } from '@core/plugin-sdk'

/**
 * Exo · PostHog analytics for published pages.
 *
 * Ships posthog-js (no-external build) as a same-origin frontend asset, so the
 * published-page CSP (`script-src 'self'`) allows it, and lists PostHog's
 * ingest host so the injection pipeline adds it to `connect-src`.
 * Records only on exoent.co hosts; elsewhere PostHog loads opted out.
 */
export default definePlugin({
  id: 'exo.analytics.posthog',
  name: 'Exo PostHog Analytics',
  version: '0.1.0',
  description: 'PostHog page analytics for the Exo site, served from the CMS itself. Records only on exoent.co.',

  permissions: [permissions.frontendAssets],

  networkAllowedHosts: ['us.i.posthog.com', 'us-assets.i.posthog.com'],

  frontend: {
    assets: [{ kind: 'script', src: 'frontend/posthog.js', placement: 'head-end', strategy: 'defer' }],
  },
})
