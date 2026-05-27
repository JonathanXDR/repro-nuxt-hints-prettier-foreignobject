# Repro: `@nuxt/hints@1.1.2` `htmlValidate` crashes on SVG `<foreignObject>`

Minimal Nuxt 4 project showing that the `htmlValidate` hint feature pipes every SSR HTML response through `prettier.format` before validation, and prettier's HTML parser crashes on the SVG → HTML namespace switch inside `<foreignObject>`.

## What you should see

1. `npm run dev`
2. Open the page in a browser.
3. Server console:

```
SyntaxError: Unexpected closing tag ":svg:foreignObject"
    at ...prettier...
```

The page still renders (the error happens *after* SSR), but the hint feature is unusable and the dev-server console is flooded.

## Why it fails

`@nuxt/hints` formats the SSR HTML with prettier before handing it to html-validate. Prettier's HTML parser does not handle SVG↔HTML namespace transitions; `<foreignObject>` (which holds HTML inside an SVG) is the canonical case.

`foreignObject` is the only practical way to get HTML-namespaced markup (real `<img srcset>` density picking, real DOM text wrapping) inside an SVG container — common for portrait clippers and SVG-clipped content blocks.

## Workaround

Set `hints.features.htmlValidate: false`. This disables HTML validation entirely, since the formatter and the validator are coupled.

## Ask

Either:

1. Wrap the `prettier.format` call in try/catch and fall through to unformatted HTML for the validator, **or**
2. Skip prettier entirely — html-validate accepts unformatted HTML and the prettifying is purely cosmetic for the dev-time output.

## Versions

- `nuxt@4.4.6`
- `@nuxt/hints@1.1.2`
