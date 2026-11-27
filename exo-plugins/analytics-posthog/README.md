# exo.analytics.posthog — PostHog for the Exo site

Frontend-only plugin. Bundles `posthog-js` (pinned, `module.no-external` build) into `frontend/posthog.js`, which the CMS serves from `/uploads/plugins/…` and injects into every published page. Same-origin, so the page CSP (`script-src 'self'`) allows it; `networkAllowedHosts` (`us.i.posthog.com`, `us-assets.i.posthog.com`) adds PostHog to `connect-src`.

- **Records only on `exoent.co` hosts.** On cms.exoflowos.com and branch previews PostHog loads opted out, so `window.posthog` exists for page scripts (the site's Apply-link hand-off reads `get_distinct_id()`) but nothing is sent.
- Same public project key as apply.exoent.co; `cross_subdomain_cookie` keeps one visitor id across both.
- No session recording, no external script loading.

## Build and install

```sh
cd exo-plugins/analytics-posthog
bun install                                      # plugin-local posthog-js
bun ../../src/core/plugin-sdk/cli/index.ts lint
bun ../../src/core/plugin-sdk/cli/index.ts build # zip step needs `zip`; on Windows zip dist/ with forward-slash names
```

Install in Plugins → Upload and grant `frontend.assets`, or with the workspace script `cms-api.ts … install` and `PLUGIN_ID=exo.analytics.posthog PLUGIN_GRANT=frontend.assets`.

Verified 2026-11-26 on cms.exoflowos.com: tag injected, `window.posthog` defined and opted out off-site, PostHog config fetch allowed by CSP.
