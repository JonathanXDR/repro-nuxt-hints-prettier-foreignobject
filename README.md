# Repro: `@nuxt/hints@1.1.2` `htmlValidate` Nitro plugin crashes on SVG `<foreignObject>`

Minimal Nuxt 4 project showing that the `htmlValidate` hint feature pipes
every SSR HTML response through `prettier.format(..., { parser: 'html' })`
before handing it to html-validate. Prettier's HTML parser cannot follow
the SVG → HTML namespace transition inside `<foreignObject>`, so the
`render:response` hook throws and validation never runs.

## Steps to reproduce

```bash
npm install
npm run dev
```

1. Open the printed local URL in a browser.
2. Observe the dev-server console:

   ```
   SyntaxError: Unexpected closing tag ":svg:foreignObject"
       at Object.parse (.../node_modules/prettier/plugins/html.mjs:…)
       at format    (.../node_modules/prettier/index.mjs:…)
       at render:response hook
         (.../node_modules/@nuxt/hints/dist/runtime/html-validate/nitro.plugin.js:37)
   ```

3. The page still renders — the throw happens *after* SSR — but the
   html-validate report for the page is never stored, the devtools panel
   stays empty, and the console is flooded on every navigation.

## Expected behaviour

A page containing `<svg><foreignObject>…</foreignObject></svg>` does not
prevent html-validate from running. Either prettier's failure is caught
and the validator falls back to unformatted HTML, or the formatter is
skipped entirely (html-validate accepts both).

## Actual behaviour

The `render:response` Nitro hook throws and the validation pipeline halts
for every page that contains `<foreignObject>`. The only workaround is
turning the feature off (`hints.features.htmlValidate: false`), which
also disables every other validation rule.

## Root cause

`node_modules/@nuxt/hints/dist/runtime/html-validate/nitro.plugin.js`:

```js
import { HtmlValidate } from 'html-validate'
import { format } from 'prettier/standalone'
import html from 'prettier/parser-html'
// …
nitro.hooks.hook('render:response', async (response, { event }) => {
  if (typeof response.body === 'string' && /* …html content-type… */) {
    const formattedBody = await format(response.body, {
      plugins: [html],
      parser: 'html',                       // ← throws on <foreignObject>
    })
    const results = await validator.validateString(formattedBody)
    // …
  }
})
```

There is no `try/catch` around the `format(…)` call. When prettier throws
(because its HTML parser does not handle SVG → HTML namespace
transitions), the entire response hook fails, the report is never
written, and Nitro logs the error on every render.

The formatter is purely cosmetic — html-validate accepts the original
unformatted HTML directly via `validator.validateString(response.body)`.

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
opt-out, so the workaround costs every other validation check the project
would otherwise get.

## Related upstream activity

- PR [`nuxt/hints#253`](https://github.com/nuxt/hints/pull/253) —
  *"feat: html-validate integration"* (merged 2026-03-04, introduced the
  plugin shown above).
- PR [`#338`](https://github.com/nuxt/hints/pull/338) —
  *"chore(deps): update dependency html-validate to v11"* (open). Bumping
  html-validate does not address the formatter crash; the bug is in the
  prettier step before the validator runs.

No existing issue covers `<foreignObject>` or the prettier wrapping
specifically.

## Environment

- `nuxt@4.4.6`
- `@nuxt/hints@1.1.2`
- `typescript@6.0.3`
- Node.js ≥ 20.19
