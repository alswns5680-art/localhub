<template>
  <div class="chatbot-widget">
    <button class="chatbot-button" @click="open = !open">챗봇</button>
    <div class="chatbot-panel" v-if="open">
      <header>
        <h3>LocalHub 챗봇</h3>
        <button @click="open = false">닫기</button>
      </header>
      <div class="chat-history">
        <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
          <p>{{ message.content }}</p>
        </div>
      </div>
      <form @submit.prevent="sendMessage">
        <input v-model="inputText" type="text" placeholder="부산 여행 정보를 물어보세요" />
        <button type="submit">전송</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const open = ref(false)
const inputText = ref('')
const messages = ref([
  { role: 'assistant', content: '안녕하세요! 부산 여행을 도와드릴게요.' },
])

function sendMessage() {
  if (!inputText.value.trim()) {
    return
  }

  messages.value.push({ role: 'user', content: inputText.value })
  messages.value.push({ role: 'assistant', content: '챗봇 응답은 OpenAI API 연동 후 처리됩니다.' })
  inputText.value = ''
}
</script>

<style scoped>
.chatbot-widget {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 20;
}
.chatbot-button {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: #0047ff;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}
.chatbot-panel {
  width: 320px;
  height: 420px;
  background: #ffffff;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
  border-radius: 24px;
  padding: 18px;
  margin-top: 12px;
  display: flex;
  flex-direction: column;
}
.chatbot-panel header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.chat-history {
  flex: 1;
  overflow-y: auto;
  padding-right: 6px;
  margin-bottom: 12px;
}
.message {
  padding: 10px 12px;
  border-radius: 16px;
  margin-bottom: 10px;
}
.message.user {
  background: #e8f0ff;
  text-align: right;
}
.message.assistant {
  background: #f4f4f7;
}
form {
  display: flex;
  gap: 10px;
}
form input {
  flex: 1;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid #ddd;
}
form button {
  padding: 10px 16px;
  border-radius: 14px;
  border: none;
  background: #0036cc;
  color: #fff;
}
</style>
