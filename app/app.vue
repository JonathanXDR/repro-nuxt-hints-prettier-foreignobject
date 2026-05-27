<template>
  <main>
    <h1>repro: @nuxt/hints htmlValidate crashes on SVG &lt;foreignObject&gt;</h1>
    <p>
      Expected: html-validate report stored, browser shows the devtools badge.
      Actual: the Nitro <code>render:response</code> hook throws
      <code>SyntaxError: Unexpected closing tag ":svg:foreignObject"</code>
      because prettier's HTML parser can't follow the SVG → HTML namespace
      switch.
    </p>
    <!--
      <foreignObject> is the only practical way to embed HTML-namespaced
      markup (real <img srcset> density picking, real text wrapping) inside
      an SVG container. Common for SVG-clipped portraits and content blocks.
    -->
    <svg
      width="200"
      height="100"
      xmlns="http://www.w3.org/2000/svg"
    >
      <foreignObject
        x="0"
        y="0"
        width="200"
        height="100"
      >
        <div xmlns="http://www.w3.org/1999/xhtml">
          html inside svg
        </div>
      </foreignObject>
    </svg>
  </main>
</template>
