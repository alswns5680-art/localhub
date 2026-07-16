<template>
  <main class="page community-page">
    <section class="community-hero">
      <div>
        <p class="eyebrow">BUSAN COMMUNITY</p>
        <h1>부산 이야기, <em>온나</em>에서 나눠요.</h1>
        <p class="hero-description">여행 팁부터 동네의 소소한 이야기까지, 누구나 편하게 남길 수 있는 익명 커뮤니티예요.</p>
      </div>
      <div class="hero-stat" aria-label="게시글 수">
        <strong>{{ totalCount }}</strong>
        <span>개의 이야기</span>
      </div>
    </section>

    <section class="board-shell">
      <div class="board-heading">
        <div>
          <p class="section-kicker">COMMUNITY BOARD</p>
          <h2>자유 게시판</h2>
        </div>
        <router-link to="/community/new" class="write-button">
          <span aria-hidden="true">+</span> 새 글 작성
        </router-link>
      </div>

      <div class="board-toolbar">
        <label class="search-box">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input v-model="search" type="search" placeholder="제목 또는 내용으로 검색" aria-label="게시물 검색" />
        </label>
        <select v-model="sortOption" class="select-sort" aria-label="게시글 정렬">
          <option value="new">최신순</option>
          <option value="views">조회순</option>
        </select>
      </div>

      <div class="list-caption">
        <span>전체 <b>{{ totalCount }}</b>개</span>
        <span>서로를 존중하는 따뜻한 대화를 나눠주세요.</span>
      </div>

      <section class="community-list">
        <div class="list-head" aria-hidden="true">
          <span>번호</span><span>게시글</span><span>작성자 · 작성일</span><span>조회 · 댓글</span>
        </div>
      <ul>
        <li v-if="!filteredPosts || !filteredPosts.length" class="empty">
          <strong>검색 결과가 없어요.</strong>
          <span>다른 검색어로 다시 찾아보세요.</span>
        </li>
        <li v-for="(post, idx) in pagedPosts" :key="post.id" class="post-item">
          <div class="post-main" @click="goDetail(post.id)">
            <div class="post-index">{{ totalCount - (page - 1) * pageSize - idx }}</div>
            <div class="post-content">
              <strong class="post-title" v-html="highlight(post.title)"></strong>
              <p class="post-excerpt" v-html="highlight(truncate(post.body, 140))"></p>
            </div>
          </div>
          <div class="post-meta">
            <div class="author-info">
              <span class="author-avatar">{{ (post.author || '익명').slice(0, 1) }}</span>
              <div>
                <span class="author">{{ post.author || '익명' }}</span>
                <span class="date">{{ post.date }}</span>
              </div>
            </div>
            <div class="post-counts">
              <span>조회 {{ post.views || 0 }}</span>
              <span>댓글 {{ (post.comments || []).length }}</span>
              <button class="btn-delete" @click.stop="removePost(post.id)">삭제</button>
            </div>
          </div>
        </li>
      </ul>
      </section>
    </section>

    <nav class="pager" v-if="pageCount > 1" aria-label="게시글 페이지 이동">
      <div class="pager-controls">
        <button :disabled="page <= 1" @click="page--">이전</button>
        <span><b>{{ page }}</b> / {{ pageCount }}</span>
        <button :disabled="page >= pageCount" @click="page++">다음</button>
      </div>
    </nav>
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
.page { max-width: 1180px; margin: 0 auto; padding: 36px 32px 56px; }
.community-hero { display: flex; justify-content: space-between; gap: 24px; align-items: flex-end; padding: 34px 38px; border-radius: 28px; color: #16323d; background: linear-gradient(120deg, #f6fbff 0%, #dff6ff 50%, #fff7ec 100%); box-shadow: 0 18px 42px rgba(22, 50, 61, 0.06); }
.eyebrow, .section-kicker { margin: 0 0 8px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.13em; }
.eyebrow { color: #ff7a45; }
.community-hero h1 { margin: 0; font-size: clamp(1.8rem, 3.4vw, 2.6rem); letter-spacing: -0.045em; }
.community-hero h1 em { color: #ffc0ad; font-style: normal; }
.hero-description { max-width: 640px; margin: 13px 0 0; color: rgba(22,50,61,0.78); line-height: 1.65; }
.hero-stat { display: flex; flex-direction: column; min-width: 130px; padding: 16px 20px; border: 1px solid rgba(22,50,61,0.06); border-radius: 18px; background: rgba(255,255,255,0.75); backdrop-filter: blur(6px); }
.hero-stat strong { font-size: 1.65rem; line-height: 1; color: #16323d; }
.hero-stat span { margin-top: 7px; color: rgba(22,50,61,0.72); font-size: 0.82rem; }
.board-shell { margin-top: 26px; padding: 30px; border: 1px solid #f2e8e3; border-radius: 26px; background: #fff; box-shadow: 0 12px 36px rgba(56, 38, 27, 0.06); }
.board-heading { display: flex; justify-content: space-between; align-items: center; gap: 20px; }
.section-kicker { color: var(--primary); }
.board-heading h2 { margin: 0; color: #263c48; font-size: 1.45rem; letter-spacing: -0.035em; }
.write-button { display: inline-flex; align-items: center; gap: 7px; padding: 11px 17px; border-radius: 12px; background: var(--primary); color: #fff; font-weight: 800; box-shadow: 0 8px 18px rgba(255,107,72,0.2); transition: transform 0.18s ease, background 0.18s ease; }
.write-button:hover { transform: translateY(-2px); background: #ed5937; }
.write-button span { font-size: 1.25rem; line-height: 0.8; }
.board-toolbar { display: flex; justify-content: flex-end; gap: 10px; margin: 26px 0 16px; }
.search-box { display: flex; align-items: center; width: min(360px, 100%); padding: 0 13px; border: 1px solid #e8ded8; border-radius: 12px; background: #fffdfc; transition: border-color 0.18s ease, box-shadow 0.18s ease; }
.search-box:focus-within { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary-soft); }
.search-icon { margin-right: 8px; color: #9a8c85; font-size: 1.4rem; line-height: 1; transform: rotate(-20deg); }
.search-box input { width: 100%; padding: 12px 0; border: 0; outline: 0; background: transparent; color: var(--text); }
.select-sort {
  min-width: 94px; padding: 0 12px; border: 1px solid #e8ded8; border-radius: 12px; background: #fffdfc; color: #665b56; cursor: pointer;
}
.list-caption { display: flex; justify-content: space-between; margin: 0 2px 10px; color: #92847d; font-size: 0.83rem; }
.list-caption b { color: var(--primary); }
.community-list { border-top: 1px solid #354e5b; }
.community-list ul { list-style: none; margin: 0; padding: 0; }
.list-head, .post-item { display: grid; grid-template-columns: 58px minmax(0, 1fr) 172px 150px; gap: 14px; align-items: center; }
.list-head { min-height: 42px; padding: 0 14px; color: #968982; font-size: 0.76rem; font-weight: 700; background: #fcf9f7; }
.list-head span:nth-child(3), .list-head span:nth-child(4) { text-align: center; }
.post-item { position: relative; min-height: 94px; padding: 18px 14px; border-bottom: 1px solid #f0e8e4; transition: background 0.18s ease; }
.post-item:hover { background: #fff9f6; }
.post-main { display: contents; cursor: pointer; }
.post-index { color: #b0a39d; font-size: 0.83rem; font-weight: 700; text-align: center; }
.post-content { min-width: 0; }
.post-title { display: block; overflow: hidden; margin-bottom: 8px; color: #293d48; font-size: 1rem; letter-spacing: -0.02em; text-overflow: ellipsis; white-space: nowrap; }
.post-title :deep(mark), .post-excerpt :deep(mark) { padding: 0; background: #ffe5dc; color: inherit; }
.post-excerpt { overflow: hidden; margin: 0; color: #8c807a; font-size: 0.88rem; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.post-meta { display: contents; }
.author-info { display: flex; align-items: center; justify-content: center; gap: 8px; min-width: 0; }
.author-avatar { display: grid; flex: 0 0 auto; width: 28px; height: 28px; place-items: center; border-radius: 50%; background: #e8f1f1; color: #41626a; font-size: 0.72rem; font-weight: 800; }
.author-info > div { display: grid; gap: 3px; min-width: 0; }
.author, .date { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.author { color: #665952; font-size: 0.78rem; font-weight: 700; }
.date { color: #aa9e97; font-size: 0.72rem; }
.post-counts { display: flex; align-items: center; justify-content: center; gap: 8px; color: #9a8c85; font-size: 0.76rem; white-space: nowrap; }
.post-counts span + span::before { margin-right: 8px; color: #d5cac5; content: '·'; }
.btn-delete { padding: 4px 0; border: 0; background: transparent; color: #c6b9b3; font-size: 0.72rem; cursor: pointer; opacity: 0; transition: color 0.18s ease, opacity 0.18s ease; }
.post-item:hover .btn-delete, .btn-delete:focus-visible { opacity: 1; }
.btn-delete:hover { color: #d85a42; }
.empty { display: grid; gap: 7px; padding: 68px 20px; text-align: center; color: #a0938c; }
.empty strong { color: #5f514b; }
.pager { display: flex; justify-content: center; margin-top: 24px; }
.pager-controls { display: flex; align-items: center; gap: 12px; color: #83756e; font-size: 0.85rem; }
.pager button { padding: 8px 12px; border: 1px solid #eadfd9; border-radius: 9px; background: #fff; color: #675a54; cursor: pointer; }
.pager button:disabled { cursor: default; opacity: 0.4; }
.pager b { color: var(--primary); }

@media (max-width: 760px) {
  .page { padding: 22px 18px 42px; }
  .community-hero { padding: 28px 24px; align-items: flex-start; }
  .hero-stat { display: none; }
  .board-shell { padding: 22px 18px; border-radius: 20px; }
  .list-head { display: none; }
  .post-item { display: flex; align-items: flex-start; gap: 10px; min-height: 0; padding: 17px 6px; }
  .post-main { display: flex; flex: 1; gap: 10px; min-width: 0; }
  .post-index { width: 22px; padding-top: 2px; }
  .post-meta { display: flex; flex: 0 0 auto; flex-direction: column; align-items: flex-end; gap: 8px; }
  .author-info { justify-content: flex-end; }
  .author-avatar { display: none; }
  .post-counts { justify-content: flex-end; }
  .btn-delete { opacity: 1; }
}

@media (max-width: 520px) {
  .community-hero { border-radius: 20px; }
  .community-hero h1 { font-size: 1.65rem; }
  .hero-description { font-size: 0.87rem; }
  .board-heading { align-items: flex-start; }
  .write-button { padding: 10px 12px; font-size: 0.82rem; white-space: nowrap; }
  .board-toolbar { flex-direction: column; margin-top: 20px; }
  .search-box { width: 100%; }
  .select-sort { min-height: 42px; }
  .list-caption span:last-child { display: none; }
  .post-excerpt { display: none; }
  .post-title { margin: 0; white-space: normal; line-height: 1.4; }
  .author-info .date { display: none; }
  .post-counts { gap: 5px; font-size: 0.7rem; }
  .post-counts span + span::before { margin-right: 5px; }
}
</style>
