# Next 16 PPR metadata boundary repro

Minimal reproduction for a Next.js 16.2.3 App Router metadata boundary mismatch
with Cache Components / PPR and `htmlLimitedBots: /.*/`.

## What this demonstrates

`htmlLimitedBots: /.*/` is documented as fully disabling streaming metadata.
In this app, the runtime helper chooses blocking metadata for a non-empty
browser user agent, Googlebot, and Bingbot. However, the PPR no-user-agent
prerender path still uses the streaming metadata tree shape.

That creates a prerender/runtime tree mismatch:

```txt
Expected the resume to render <div> in this slot but instead it rendered <__next_metadata_boundary__>.
```

## Setup

```bash
npm install
npm run build
npm run start
```

## Reproduction

In another terminal:

```bash
curl -sS \
  -A 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/537.36 Chrome/124 Safari/537.36' \
  -o /tmp/browser.html \
  http://127.0.0.1:3099/posts/alpha

curl -sS \
  -A 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Safari/537.36' \
  -o /tmp/googlebot.html \
  http://127.0.0.1:3099/posts/alpha
```

Observed locally:

- Browser-like UA returns `200`, but metadata is not in the initial head and
  the server logs the resume mismatch.
- Googlebot/Bingbot return `200` with metadata in the initial head.
- Empty/no-UA document request also streams metadata outside the initial head.

The route is PPR in the production build:

```txt
└ ◐ /posts/[slug]
  ├ /posts/[slug]
  └ /posts/alpha
```

## Relevant config

```ts
const nextConfig = {
  cacheComponents: true,
  htmlLimitedBots: /.*/,
}
```

## Why this matters

The documented config makes runtime metadata rendering appear invariant, but
the PPR shell can still be generated with a different metadata component tree
because the no-user-agent path in Next's app-page template forces streaming
metadata.
