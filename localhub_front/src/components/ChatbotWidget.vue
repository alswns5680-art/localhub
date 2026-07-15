<template>
  <div class="chatbot-widget">
    <button class="chatbot-button" @click="open = !open" aria-label="챗봇 열기">
      <img src="/chatbot-avatar.png" alt="갈맹이" class="chatbot-button-img" />
    </button>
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
        <input v-model="inputText" :disabled="loading" type="text" placeholder="부산 여행 정보를 물어보세요" />
        <button type="submit" :disabled="loading">{{ loading ? '전송 중…' : '전송' }}</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const open = ref(false)
const inputText = ref('')
const loading = ref(false)
const messages = ref([
  { role: 'assistant', content: '안녕! 나는 갈맹이야 — 부산 여기저기 친절히 알려줄게요.' },
])

async function callOpenAI(msgs) {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: msgs }),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`OpenAI proxy error ${res.status}: ${text}`)
    }
    const data = await res.json()
    const reply = data?.choices?.[0]?.message?.content || null
    return reply
  } catch (err) {
    console.error('OpenAI proxy call failed', err)
    throw err
  }
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return

  // push user message
  messages.value.push({ role: 'user', content: text })
  // show temporary assistant placeholder
  messages.value.push({ role: 'assistant', content: '갈맹이가 답변 중입니다…' })
  inputText.value = ''

  loading.value = true
  try {
    const reply = await callOpenAI(messages.value.map((m) => ({ role: m.role, content: m.content })))
    const lastIdx = messages.value.map((m) => m.role).lastIndexOf('assistant')
    if (lastIdx >= 0) messages.value[lastIdx].content = reply || '답변이 없습니다.'
  } catch (err) {
    const lastIdx = messages.value.map((m) => m.role).lastIndexOf('assistant')
    if (lastIdx >= 0) {
      messages.value[lastIdx].content =
        `응답을 가져오지 못했습니다.\n${err.message}`
    }
  } finally {
    loading.value = false
  }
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
  padding: 0;
  border-radius: 50%;
  border: 3px solid rgba(0,0,0,0.08); /* stronger separation */
  background: #fff; /* white background to separate from page */
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(0,0,0,0.12); /* base shadow */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: transform 220ms cubic-bezier(.2,.9,.2,1), box-shadow 220ms ease, border-color 180ms ease;
}
.chatbot-button-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 50%;
}

.chatbot-button:focus { outline: none }
.chatbot-button:focus-visible { box-shadow: 0 12px 30px rgba(0,0,0,0.16), 0 0 0 6px rgba(59,130,246,0.12) }
.chatbot-button:hover { transform: translateY(-6px) scale(1.03); box-shadow: 0 18px 40px rgba(0,0,0,0.18); border-color: rgba(0,0,0,0.12) }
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
