export default defineNuxtConfig({
  compatibilityDate: '2026-03-21',
  modules: ['@nuxt/hints'],

  // `htmlValidate` is the failing feature: the Nitro plugin at
  // `node_modules/@nuxt/hints/dist/runtime/html-validate/nitro.plugin.js`
  // pipes every SSR HTML response through `prettier.format(..., { parser: 'html' })`
  // before handing it to html-validate. Prettier's HTML parser cannot
  // follow the SVG → HTML namespace switch inside `<foreignObject>`, so the
  // `render:response` hook throws and the report is never produced.
  hints: {
    features: {
      htmlValidate: true,
    },
  },
})
