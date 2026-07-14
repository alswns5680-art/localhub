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
