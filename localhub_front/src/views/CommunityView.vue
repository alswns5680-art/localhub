<template>
  <main class="page community-page">
    <section class="page-header">
      <div class="header-left">
        <p class="page-label">커뮤니티</p>
        <h1>익명 게시판</h1>
      </div>
      <div class="header-controls">
        <input v-model="search" class="search-input" placeholder="게시물 검색 (제목/내용)" />
        <select v-model="sortOption" class="select-sort" aria-label="정렬">
          <option value="new">최신순</option>
          <option value="views">조회순</option>
        </select>
        <router-link to="/community/new" class="button primary">글쓰기</router-link>
      </div>
    </section>

    <section class="community-list clean-list">
      <ul>
        <li v-if="!filteredPosts || !filteredPosts.length" class="empty">게시물이 없습니다.</li>
        <li v-for="(post, idx) in pagedPosts" :key="post.id" class="post-item">
          <div class="post-main" @click="goDetail(post.id)">
            <div class="post-index">{{ totalCount - (page - 1) * pageSize - idx }}</div>
            <div class="post-content">
              <strong class="post-title" v-html="highlight(post.title)"></strong>
              <p class="post-excerpt" v-html="highlight(truncate(post.body, 140))"></p>
            </div>
          </div>
          <div class="post-meta">
            <div class="meta-top">
              <span class="author">{{ post.author || '익명' }}</span>
              <span class="date">{{ post.date }}</span>
            </div>
            <div class="meta-bottom">
              <span class="views">조회 {{ post.views || 0 }}</span>
              <span class="comments">댓글 {{ (post.comments || []).length }}</span>
              <button class="btn-delete" @click.stop="removePost(post.id)">삭제</button>
            </div>
          </div>
        </li>
      </ul>
    </section>
    <section class="pager" v-if="pageCount > 1">
      <div class="pager-controls">
        <button :disabled="page<=1" @click="page--">이전</button>
        <span>{{ page }} / {{ pageCount }}</span>
        <button :disabled="page>=pageCount" @click="page++">다음</button>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

const storedPosts = localStorage.getItem('localhub_posts')
const posts = ref(storedPosts ? JSON.parse(storedPosts) : null)

function savePosts() {
  localStorage.setItem('localhub_posts', JSON.stringify(posts.value))
}

// notify other parts of the app that posts changed
function notifyPostsUpdated() {
  try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch (e) {}
}

// Initialize dummy data when there are no saved posts
if (!posts.value) {
  posts.value = [
    {
      id: 1,
      title: '부산 맛집 추천해주세요',
      body: '해운대 근처 국밥 잘하는 곳 아시는 분?',
      password: '1111',
      author: '익명',
      views: 12,
      comments: [
        { id: 1, body: '저는 ~~가 맛있어요', date: '2026-07-10' },
      ],
      date: '2026-07-10',
    },
    {
      id: 2,
      title: '주말 나들이 코스',
      body: '날씨 좋은 주말에 가기 좋은 코스 추천해요.',
      password: '2222',
      author: '익명',
      views: 8,
      comments: [],
      date: '2026-07-12',
    },
    {
      id: 3,
      title: '영도 다리 야경',
      body: '영도 다리 근처 사진 스팟 공유합니다.',
      password: '3333',
      author: '사진러',
      views: 21,
      comments: [{ id: 1, body: '멋지네요!', date: '2026-07-13' }],
      date: '2026-07-13',
    },
  ]
  savePosts()
}

function removePost(id) {
  const post = posts.value.find((p) => p.id === id)
  if (!post) return
  const input = window.prompt('삭제하려면 비밀번호를 입력하세요:')
  if (input === null) return // cancelled
  if (String(input) !== String(post.password)) {
    window.alert('비밀번호가 일치하지 않습니다.')
    return
  }
  posts.value = posts.value.filter((p) => p.id !== id)
  savePosts()
  notifyPostsUpdated()
}

const router = useRouter()
function goDetail(id) {
  router.push(`/community/${id}`)
}

const search = ref('')
const sortOption = ref('new')
const page = ref(1)
const pageSize = ref(6)

const normalizedList = computed(() => posts.value || [])

const filteredPosts = computed(() => {
  const q = String(search.value || '').trim().toLowerCase()
  if (!q) return normalizedList.value
  return normalizedList.value.filter((p) => {
    return (
      String(p.title || '').toLowerCase().includes(q) ||
      String(p.body || '').toLowerCase().includes(q)
    )
  })
})

const sortedPosts = computed(() => {
  const list = [...(filteredPosts.value || [])]
  if (sortOption.value === 'views') {
    return list.sort((a, b) => (b.views || 0) - (a.views || 0))
  }
  return list.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
})

const totalCount = computed(() => sortedPosts.value.length)
const pageCount = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize.value)))

const pagedPosts = computed(() => {
  const p = Math.max(1, Math.min(page.value, pageCount.value))
  const start = (p - 1) * pageSize.value
  return sortedPosts.value.slice(start, start + pageSize.value)
})

// keep page in range when data changes
watch([totalCount, pageSize, search, sortOption], () => {
  page.value = 1
})

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function highlight(text) {
  const q = String(search.value || '').trim()
  if (!q) return escapeHtml(text)
  const re = new RegExp(`(${q.replace(/[-\\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'ig')
  return escapeHtml(text).replace(re, '<mark>$1</mark>')
}

function truncate(text, n = 140) {
  if (!text) return ''
  return text.length > n ? text.slice(0, n).trim() + '…' : text
}
</script>

<style scoped>
.page { padding: 28px 32px; }
.page-label { color: var(--primary); font-weight: 700; }
.page-header { display:flex; justify-content:space-between; align-items:center; gap:18px; margin-bottom:18px }
.header-left h1 { margin:4px 0 0 }
.header-controls { display:flex; gap:12px; align-items:center }
.search-input { padding:10px 12px; border-radius:12px; border:1px solid var(--border); width:240px; background:var(--surface-strong) }
/* Sort select (rounded with custom chevron) */
.select-sort {
  padding:10px 12px 10px 12px;
  padding-right:40px;
  border-radius:999px;
  border:1px solid var(--border);
  background: var(--surface-strong);
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>");
  background-repeat: no-repeat;
  background-position: right 12px center;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
}

/* Header write button styling */
.header-controls .button.primary {
  padding:10px 16px;
  border-radius:999px;
  background: linear-gradient(90deg, var(--primary), #ff8a6a);
  color:#fff;
  border: none;
  box-shadow: 0 10px 30px rgba(255,107,72,0.12);
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-weight:600;
}

.community-list { margin-top: 8px; }
.clean-list ul { list-style: none; margin: 0; padding: 0; }
.clean-list .empty { padding: 40px; text-align: center; color: var(--muted); }
.clean-list .post-item { display:flex; justify-content:space-between; gap:16px; padding:14px 16px; align-items:flex-start; border-bottom:1px solid var(--border); background: transparent }
.post-main { display:flex; gap:12px; align-items:flex-start; cursor:pointer; flex:1 }
.post-index { width:48px; min-width:48px; text-align:center; color:var(--muted); font-weight:700 }
.post-content { flex:1 }
.post-title { display:block; margin:0 0 6px; font-size:1.02rem }
.post-excerpt { margin:0; color:var(--muted); max-height:40px; overflow:hidden; text-overflow:ellipsis }
.post-meta { width:220px; display:flex; flex-direction:column; gap:8px; align-items:flex-end }
.meta-top { color:var(--muted); font-size:0.9rem }
.meta-top .author { margin-right:8px }
.meta-bottom { color:var(--muted); font-size:0.9rem; display:flex; gap:10px; align-items:center }
.btn-delete { background:transparent; border:1px solid var(--border); padding:6px 8px; border-radius:8px; cursor:pointer }

button, .button { cursor:pointer }

@media (max-width: 800px) {
  .post-meta { width:140px; align-items:flex-start }
  .search-input { width:160px }
}

@media (max-width: 520px) {
  .page { padding:18px }
  .clean-list .post-item { flex-direction:column; align-items:stretch }
  .post-meta { width:100%; display:flex; justify-content:space-between }
}
</style>
