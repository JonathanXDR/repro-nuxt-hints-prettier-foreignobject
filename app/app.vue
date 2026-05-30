<template>
  <main>
    <h1>repro: @nuxt/hints htmlValidate crashes on SVG &lt;foreignObject&gt; with nested &lt;picture&gt;</h1>
    <p>
      Expected: html-validate report is stored, the page contains a
      <code>&lt;script id="hints-html-validate"&gt;</code> tag.
      Actual: the Nitro <code>render:response</code> hook throws
      <code>SyntaxError: Unexpected closing tag ":svg:picture"</code>
      from prettier, the report is never stored, and the page is served
      without the inline report.
    </p>
    <!--
      The pattern that triggers prettier's HTML parser is a <picture>
      (or any element whose tag name collides with an SVG-2 element name
      that html-parser-2 enters into a `:svg:` namespace state for) nested
      inside <foreignObject>. This is the exact expansion produced by
      <NuxtImg> when responsive sources are configured, which is a common
      shape for SVG-clipped portraits in real Nuxt apps.
    -->
    <svg
      width="275"
      height="275"
      xmlns="http://www.w3.org/2000/svg"
    >
      <clipPath id="portrait-clip">
        <circle
          cx="137"
          cy="137"
          r="137"
        />
      </clipPath>
      <foreignObject
        x="0"
        y="0"
        width="275"
        height="275"
        clip-path="url(#portrait-clip)"
      >
        <picture xmlns="http://www.w3.org/1999/xhtml">
          <source
            type="image/avif"
            srcset="/img/portrait_275.avif 1x, /img/portrait_550.avif 2x"
          >
          <source
            type="image/webp"
            srcset="/img/portrait_275.webp 1x, /img/portrait_550.webp 2x"
          >
          <img
            src="/img/portrait_275.jpg"
            srcset="/img/portrait_275.jpg 1x, /img/portrait_550.jpg 2x"
            alt="portrait"
            width="275"
            height="275"
          >
        </picture>
      </foreignObject>
    </svg>
  </main>
</template>
