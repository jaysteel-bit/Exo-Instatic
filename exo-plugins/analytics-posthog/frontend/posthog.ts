// PostHog for published pages, served same-origin (the page CSP allows only 'self' scripts).
// The "no-external" build never loads extra scripts from PostHog's CDN; capture goes to
// us.i.posthog.com, which the plugin's networkAllowedHosts adds to connect-src.
// @ts-expect-error posthog-js ships no types for this deep path; the default export is the posthog instance.
import posthog from 'posthog-js/dist/module.no-external'

// Public project key (the same one apply.exoent.co uses), not a secret.
const PROJECT_KEY = 'phc_N1Clw6iwKeyIqhNrxd1cejjCuvKXPtW17bn9h6ZUw9b'
const LIVE_HOSTS = /(^|\.)exoent\.co$/

// Only the real site records. Previews and cms.exoflowos.com load PostHog opted out,
// so `window.posthog` exists for page scripts but nothing is sent.
const live = LIVE_HOSTS.test(location.hostname)

posthog.init(PROJECT_KEY, {
  api_host: 'https://us.i.posthog.com',
  defaults: '2025-11-30',
  cross_subdomain_cookie: true,
  disable_external_dependency_loading: true,
  opt_out_capturing_by_default: !live,
  disable_session_recording: true,
})
posthog.register({ site: 'exoent.co', site_version: 'v4' })
;(window as unknown as { posthog: unknown }).posthog = posthog
