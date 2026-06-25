// Deterministic reproduction of the @nuxt/hints htmlValidate crash.
//
// The htmlValidate Nitro plugin at
//   node_modules/@nuxt/hints/dist/runtime/html-validate/nitro.plugin.js
// runs every SSR HTML response through:
//
//   const formattedBody = await format(response.body, { plugins: [html], parser: 'html' })
//
// (prettier/standalone + prettier/parser-html, with no try/catch) BEFORE
// it hands the markup to html-validate. This script feeds prettier the
// exact SSR markup shape produced by the page in app/app.vue: an SVG
// <foreignObject> whose child is a <picture> (the expansion <NuxtImg>
// emits for responsive sources). Prettier's HTML parser cannot follow the
// SVG -> HTML namespace transition and throws on the ":svg:picture"
// closing tag, which is what crashes the render:response hook.
import { format } from 'prettier/standalone'
import html from 'prettier/parser-html'

// Trimmed copy of the SSR output of app/app.vue (the <picture> in a
// <foreignObject> is the load-bearing part).
const ssrBody = `<!DOCTYPE html><html><head></head><body><main>
<svg width="275" height="275" xmlns="http://www.w3.org/2000/svg">
  <foreignObject x="0" y="0" width="275" height="275">
    <picture xmlns="http://www.w3.org/1999/xhtml">
      <source type="image/avif" srcset="/img/portrait_275.avif 1x">
      <img src="/img/portrait_275.jpg" alt="portrait" width="275" height="275">
    </picture>
  </foreignObject>
</svg>
</main></body></html>`

console.log('Calling prettier.format(..., { parser: "html" }) exactly as')
console.log('@nuxt/hints dist/runtime/html-validate/nitro.plugin.js line 37 does.\n')

try {
  await format(ssrBody, { plugins: [html], parser: 'html' })
  console.log('bug did NOT reproduce: prettier formatted the markup without throwing')
  process.exit(1)
} catch (error) {
  console.log('========== REPRODUCTION RESULT ==========')
  console.log('prettier.format threw (uncaught in the plugin, so render:response')
  console.log('rejects and the page is served HTTP 500 with no html-validate report):')
  console.log('')
  console.log('  ' + String(error.message).split('\n').join('\n  '))
  console.log('========== BUG REPRODUCED ==========')
  process.exit(0)
}
