<script setup>
import HeaderNav from './components/HeaderNav.vue'
import ChatbotWidget from './components/ChatbotWidget.vue'
</script>

<template>
  <div id="app">
    <HeaderNav />
    <router-view />
    <ChatbotWidget />
  </div>
</template>

<style>
#app {
  min-height: 100vh;
  background: #f8fafc;
  color: #1b1b1b;
}
body {
  margin: 0;
  font-family: 'Noto Sans KR', sans-serif;
}
</style>

<style>
:root {
  /* Palette adapted to the onna logo: warm coral + soft teal accents */
  --bg: #fffaf8; /* very light warm background */
  --surface: #ffffff;
  --surface-strong: #fff6f2; /* subtle warm surface */
  --text: #1f2937;
  --muted: #6b7280;
  --primary: #ff6b48; /* warm coral for primary actions */
  --accent: #4fc0dd; /* soft teal for accents */
  --primary-soft: #fff3ef; /* light coral tint */
  --border: #fde6df; /* very light warm border */
  --radius: 22px;
}
* {
  box-sizing: border-box;
}
html, body, #app {
  min-height: 100%;
}
body {
  margin: 0;
  font-family: 'Noto Sans KR', sans-serif;
  background: var(--bg);
  color: var(--text);
}
a {
  color: inherit;
  text-decoration: none;
}
button, input, select, textarea {
  font: inherit;
}
</style>
