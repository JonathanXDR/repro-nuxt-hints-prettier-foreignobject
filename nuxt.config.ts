export default defineNuxtConfig({
  compatibilityDate: '2026-03-21',
  modules: ['@nuxt/hints'],

  // `htmlValidate` is the failing feature: @nuxt/hints pipes every SSR
  // HTML response through `prettier.format` before handing it to
  // html-validate. Prettier's HTML parser cannot handle the SVG → HTML
  // namespace switch inside `<foreignObject>` and throws.
  hints: {
    features: {
      htmlValidate: true,
    },
  },
})
