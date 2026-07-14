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
  --bg: #f3f6ff;
  --surface: #ffffff;
  --surface-strong: #f8fbff;
  --text: #1f2937;
  --muted: #64748b;
  --primary: #0047ff;
  --primary-soft: #e8efff;
  --border: #e2e8f0;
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
