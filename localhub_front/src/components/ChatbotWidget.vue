<template>
  <div class="chatbot-widget">
    <button class="chatbot-button" @click="open = !open">갈맹이</button>
    <div class="chatbot-panel" v-if="open">
      <header>
        <div class="header-left">
          <img src="/chatbot-avatar.png" alt="갈맹이" class="avatar" />
          <h3>갈맹이</h3>
        </div>
        <button @click="open = false">닫기</button>
      </header>
      <div class="chat-history">
        <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
          <template v-if="message.role === 'assistant'">
            <img class="msg-avatar" src="/chatbot-avatar.png" alt="bot" />
            <p>{{ message.content }}</p>
          </template>
          <template v-else>
            <p>{{ message.content }}</p>
          </template>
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
  { role: 'assistant', content: '안녕! 나는 갈맹이야 — 부산 여기저기 친절히 알려줄게요.' },
])

function sendMessage() {
  if (!inputText.value.trim()) {
    return
  }

  messages.value.push({ role: 'user', content: inputText.value })
  messages.value.push({ role: 'assistant', content: '갈맹이가 곧 답할게요 — (데모 응답입니다)' })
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
  background: var(--primary);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
}
.chatbot-panel {
  position: absolute;
  right: 0;
  bottom: 92px; /* place above the circular button (64px + 12px gap) */
  width: 340px;
  max-width: calc(100vw - 48px);
  max-height: 70vh;
  background: #ffffff;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  z-index: 100;
  box-sizing: border-box;
}
.chatbot-panel header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.chatbot-panel .header-left { display:flex; align-items:center; gap:10px }
.chatbot-panel .avatar { width:38px; height:38px; border-radius:8px; object-fit:cover }
.chatbot-panel header h3 { margin: 0; color: var(--primary); font-size: 1rem }
.chatbot-panel header button { background: transparent; border: none; color: var(--muted); cursor: pointer }
.chat-history {
  flex: 1;
  overflow-y: auto;
  padding-right: 6px;
  margin-bottom: 12px;
}
.message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 10px;
  max-width: 100%;
}
.message > p {
  margin: 0;
  padding: 10px 12px;
  border-radius: 14px;
  word-break: break-word;
}
.message.user {
  justify-content: flex-end;
}
.message.user > p {
  background: var(--primary-soft, #e8f0ff);
  color: var(--text, #000);
  align-self: flex-end;
}
.message.assistant > p {
  background: var(--surface-strong, #f4f4f7);
}
.message.assistant { align-items: flex-start }
.message.assistant .msg-avatar { width:28px; height:28px; border-radius:6px; object-fit:cover; flex-shrink:0 }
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
  background: var(--accent);
  color: #fff;
}

/* ensure panel doesn't push document layout */
.chatbot-widget, .chatbot-panel, .chatbot-button { box-sizing: border-box }

@media (max-width: 420px) {
  .chatbot-panel { right: 12px; left: 12px; width: auto; bottom: 84px }
  .chatbot-button { right: 24px; bottom: 16px }
}
</style>
