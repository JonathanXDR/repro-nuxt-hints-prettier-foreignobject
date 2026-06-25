# Repro: `@nuxt/hints@1.1.2` `htmlValidate` Nitro plugin crashes on SVG `<foreignObject>` containing a `<picture>`

Minimal Nuxt 4 project showing that the `htmlValidate` hint feature pipes
every SSR HTML response through `prettier.format(..., { parser: 'html' })`
before handing it to html-validate. Prettier's HTML parser cannot follow
the SVG to HTML namespace transition when an SVG-2 colliding tag name
(such as `<picture>`) is nested inside `<foreignObject>`, so the
`render:response` hook throws and the page is served with HTTP 500
instead of the normal SSR output.

This is the exact expansion produced by `<NuxtImg>` when responsive
sources are configured (`<picture><source><img></picture>`), which is a
common shape for SVG-clipped portraits.

## Steps to reproduce

```bash
npm install
npm run reproduce
```

`npm run reproduce` calls `prettier.format(..., { parser: 'html' })` exactly
as the plugin does and prints the thrown error (the StackBlitz start command).

For the full end-to-end path run `npm run dev` instead:

1. Open the printed local URL in a browser.
2. The page response is `HTTP 500`.
3. The dev-server console shows:

   ```
   ℹ Error: Unexpected closing tag ":svg:picture". It may happen when the
     tag has already been closed by another tag. For more info see
     https://www.w3.org/TR/html5/syntax.html#closing-elements-that-have-implied-end-tags
   ```

4. The rendered HTML does not contain the
   `<script id="hints-html-validate">` block that the plugin normally
   inlines on success.

## Expected behaviour

A page containing `<svg><foreignObject><picture>...</picture></foreignObject></svg>`
returns HTTP 200, the html-validate report is stored, and the inline
report tag is present in the response body.

## Actual behaviour

The `render:response` Nitro hook throws because prettier cannot parse the
namespace transition. The response is HTTP 500. Pages without the
`<picture>`-in-`<foreignObject>` pattern still validate successfully, so
the only available user-side workaround is turning the entire feature off
(`hints.features.htmlValidate: false`).

## Root cause

`node_modules/@nuxt/hints/dist/runtime/html-validate/nitro.plugin.js`
(import on lines 6-7, hook on line 35, the failing `format(...)` on line 37):

```js
import { HtmlValidate } from 'html-validate'
import { format } from 'prettier/standalone'
import html from 'prettier/parser-html'
// ...
nitro.hooks.hook('render:response', async (response, { event }) => {
  if (typeof response.body === 'string' && /* ...html content-type... */) {
    const formattedBody = await format(response.body, {
      plugins: [html],
      parser: 'html',                       // throws on `<picture>` inside <foreignObject>
    })
    const results = await validator.validateString(formattedBody)
    // ...
  }
})
```

There is no `try/catch` around the `format(...)` call. When prettier
throws, the entire response hook fails. The validator never runs, the
inline report is never written, and Nitro returns the SSR response as
HTTP 500.

The formatter is purely cosmetic for the inline report. `html-validate`
accepts the original unformatted HTML directly via
`validator.validateString(response.body)`.

## User-side workaround

```ts
// nuxt.config.ts
hints: {
  features: {
    htmlValidate: false,
  },
},
```

This disables the entire feature. There is no per-page or per-rule
opt-out.

## Related upstream activity

- PR [`nuxt/hints#253`](https://github.com/nuxt/hints/pull/253),
  *"feat: html-validate integration"* (merged 2026-03-04, introduced the
  plugin shown above).
- PR [`#338`](https://github.com/nuxt/hints/pull/338),
  *"chore(deps): update dependency html-validate to v11"* (open).
  Bumping html-validate does not address the formatter crash, since the
  bug is in the prettier step before the validator runs.

No existing issue covers the SVG namespace transition or the prettier
wrapping specifically.

## Environment

- `nuxt@4.4.6`
- `@nuxt/hints@1.1.2`
- `prettier@3.8.3`
- `typescript@6.0.3`
- Node.js v24.16.0
