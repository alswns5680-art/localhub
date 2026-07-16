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
          <div class="chat-history" ref="chatHistoryRef">
            <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
              <template v-if="message.role === 'assistant'">
                <img class="msg-avatar" src="/chatbot-avatar.png" alt="bot" />
                <div class="rendered" v-html="renderMarkdown(message.content)"></div>
              </template>
              <template v-else>
                <p>{{ message.content }}</p>
              </template>
            </div>
          </div>
          <button v-if="!autoScrollEnabled" class="scroll-to-bottom" @click="scrollToBottom(false)">맨 아래로 이동</button>
      <form @submit.prevent="sendMessage">
        <input v-model="inputText" :disabled="loading" type="text" placeholder="부산 여행 정보를 물어보세요" />
        <button type="submit" :disabled="loading">{{ loading ? '전송 중…' : '전송' }}</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useTourData } from '@/composables/useTourData'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'

const open = ref(false)
const inputText = ref('')
const loading = ref(false)
const { allItems } = useTourData()
const messages = ref([
  { role: 'assistant', content: '안녕! 나는 갈맹이야 — 부산 여기저기 친절히 알려줄게요.' },
])

// DOM ref for chat history to enable auto-scroll when messages update
const chatHistoryRef = ref(null)

// whether auto-scroll is enabled; disabled when user scrolls up to read
const autoScrollEnabled = ref(true)

function scrollToBottom(smooth = true) {
  const el = chatHistoryRef.value
  if (!el) return
  try {
    if (smooth && el.scrollTo) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    else el.scrollTop = el.scrollHeight
  } catch (e) {
    el.scrollTop = el.scrollHeight
  }
}

watch(messages, async () => {
  await nextTick()
  if (autoScrollEnabled.value) scrollToBottom(true)
}, { deep: true })

// detect user's manual scroll to temporarily disable auto-scroll
let _onScroll = null
onMounted(() => {
  const el = chatHistoryRef.value
  if (!el) return
  _onScroll = () => {
    const tolerance = 60
    const atBottom = el.scrollHeight - (el.scrollTop + el.clientHeight) <= tolerance
    autoScrollEnabled.value = atBottom
  }
  el.addEventListener('scroll', _onScroll, { passive: true })
})

onUnmounted(() => {
  const el = chatHistoryRef.value
  if (el && _onScroll) el.removeEventListener('scroll', _onScroll)
})

function renderMarkdown(text) {
  const raw = String(text || '')
  const md = new MarkdownIt({ html: true })
  const html = md.render(raw)
  return DOMPurify.sanitize(html)
}

const stopWords = new Set([
  '부산', '추천', '알려줘', '알려주세요', '어디', '가볼', '여행', '관광', '장소', '정보',
  '근처', '있는', '하고', '으로', '에서', '입니다', '해주세요', '해줘', '뭐야', '무엇',
])

function getKeywords(question) {
  return [...new Set(
    (question.toLowerCase().match(/[가-힣a-z0-9]{2,}/g) || [])
      .filter((word) => !stopWords.has(word)),
  )]
}

function summarizePlace(item) {
  return {
    이름: item.title || '이름 없음',
    분류: item.categoryLabel || item.contentType || '기타',
    주소: item.addr1 || '주소 정보 없음',
    소개: (item.overview || '소개 정보 없음').replace(/\s+/g, ' ').slice(0, 350),
  }
}

function findRelevantPlaces(question) {
  const keywords = getKeywords(question)

  const scored = allItems
    .map((item) => {
      const title = String(item.title || '').toLowerCase()
      const details = [item.addr1, item.overview, item.categoryLabel, item.contentType]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const score = keywords.reduce((total, keyword) => {
        if (title.includes(keyword)) return total + 3
        if (details.includes(keyword)) return total + 1
        return total
      }, 0)

      return { item, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ item }) => summarizePlace(item))

  // '부산 추천'처럼 검색어가 넓은 질문도 기본 관광 정보를 안내할 수 있게 한다.
  if (scored.length === 0) {
    return allItems.slice(0, 8).map(summarizePlace)
  }

  return scored
}

function createSystemMessage(question) {
  const places = findRelevantPlaces(question)

  return {
    role: 'system',
    content: `너는 LocalHub의 부산 지역 정보 안내 챗봇이다.
아래 [제공 데이터]에 있는 정보만 사실로 사용해 한국어로 친절하게 답변해라.
데이터에 없는 운영시간, 가격, 거리, 최신 일정 등은 추측하지 말고 "제공 데이터에서 확인할 수 없습니다"라고 답해라.
추천 요청에는 장소명, 분류, 주소를 우선 안내해라. 
사용자가 읽기 좋게 줄바꿈, 말머리 기호를 적극적으로 사용해서 가독성이 좋게 답변을 작성해라.

[제공 데이터]
${JSON.stringify(places)}`,
  }
}

async function callOpenAI(msgs) {
  if (!Array.isArray(msgs)) throw new Error('callOpenAI expects an array of messages')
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

  messages.value.push({ role: 'user', content: text })
  inputText.value = ''

  const requestMessages = [
    createSystemMessage(text),
    ...messages.value.map(({ role, content }) => ({ role, content })),
  ]

  // 응답 대기 문구는 API에 전달하지 않는다.
  messages.value.push({ role: 'assistant', content: '갈맹이가 답변 중입니다…' })
  loading.value = true
  try {
    const reply = await callOpenAI(requestMessages)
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
.message > p, .message > .rendered {
  margin: 0;
  padding: 10px 12px;
  border-radius: 14px;
  word-break: break-word;
  white-space: pre-wrap;
}

.rendered {
  font-family: 'Noto Sans KR', sans-serif;
  font-size: 0.95rem;
  line-height: 1.6;
}
.rendered pre, .rendered code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, 'Roboto Mono', 'Noto Sans Mono', monospace;
  background: #f6f7f9;
  padding: 8px;
  border-radius: 8px;
  overflow: auto;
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

.scroll-to-bottom {
  position: absolute;
  right: 18px;
  bottom: 18px;
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 8px 10px;
  border-radius: 999px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  cursor: pointer;
  font-weight:600;
}
.scroll-to-bottom:focus{outline:none}
</style>
