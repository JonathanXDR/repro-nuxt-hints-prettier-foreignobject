<template>
  <div>
    <p>repro: @nuxt/hints prettier formatter crashes on SVG &lt;foreignObject&gt;</p>
    <!--
      foreignObject is the cleanest way to get HTML-namespaced markup
      inside an SVG (e.g. for real <img srcset> density picking inside
      a clipped portrait). prettier's HTML parser can't follow the
      namespace switch.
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
  </div>
</template>
