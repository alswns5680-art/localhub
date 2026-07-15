<template>
  <main class="page community-page">
    <section class="page-header">
      <div class="header-left">
        <p class="page-label">커뮤니티</p>
        <h1>익명 게시판</h1>
      </div>
      <div class="header-controls">
        <input
          v-model="search"
          class="search-input"
          placeholder="게시물 검색 (제목/내용)"
        />
        <router-link to="/community/new" class="button primary">글쓰기</router-link>
      </div>
    </section>

    <section class="community-list forum-style">
      <div class="forum-table">
        <div class="forum-row forum-head">
          <div class="col-no">No.</div>
          <div class="col-title">제목</div>
          <div class="col-author">작성자</div>
          <div class="col-views">조회</div>
          <div class="col-comments">댓글</div>
          <div class="col-date">작성일</div>
        </div>
        <div
          v-for="(post, idx) in filteredPosts"
          :key="post.id"
          class="forum-row forum-item"
          @click="goDetail(post.id)"
        >
            <div class="col-no">{{ filteredPosts.length - idx }}</div>
          <div class="col-title">
            <strong class="title-text">{{ post.title }}</strong>
            <div class="title-excerpt">{{ post.body }}</div>
          </div>
          <div class="col-author">{{ post.author || '익명' }}</div>
          <div class="col-views">{{ post.views || 0 }}</div>
          <div class="col-comments">{{ (post.comments || []).length }}</div>
          <div class="col-date">{{ post.date }}</div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const storedPosts = localStorage.getItem('localhub_posts')
const posts = ref(storedPosts ? JSON.parse(storedPosts) : null)

function savePosts() {
  localStorage.setItem('localhub_posts', JSON.stringify(posts.value))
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
}

const router = useRouter()
function goDetail(id) {
  router.push(`/community/${id}`)
}

const search = ref('')
const filteredPosts = computed(() => {
  const q = String(search.value || '').trim().toLowerCase()
  if (!q) return posts.value
  return (posts.value || []).filter((p) => {
    return (
      String(p.title || '').toLowerCase().includes(q) ||
      String(p.body || '').toLowerCase().includes(q)
    )
  })
})
</script>

<style scoped>
.page {
  padding: 28px 32px;
}
.page-label {
  color: var(--primary);
  font-weight: 700;
}
.community-form,
.community-list {
  margin-bottom: 32px;
  padding: 28px;
  border-radius: 28px;
  background: var(--surface);
  box-shadow: 0 18px 40px rgba(15,23,42,0.05);
}
.community-form h2,
.community-list h2 {
  margin-top: 0;
}
.field {
  display: grid;
  gap: 12px;
  margin-bottom: 22px;
}
.field-row {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: flex-end;
}
.field.small {
  flex: 1;
}
input,
textarea {
  width: 100%;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--surface-strong);
  resize: vertical;
}
button {
  padding: 14px 22px;
  border-radius: 16px;
  border: none;
  cursor: pointer;
  font-weight: 700;
  transition: transform 0.2s ease;
}
button:hover {
  transform: translateY(-1px);
}
.primary {
  background: var(--primary);
  color: #fff;
}
.secondary {
  background: #f8fafc;
  color: #334155;
  border: 1px solid var(--border);
}
.community-list ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.community-list li {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 18px;
  align-items: flex-start;
  padding: 20px 0;
  border-bottom: 1px solid #eceff7;
}
.community-list li.post-item { cursor: pointer; }
.community-list li.post-item:hover { background: var(--surface-strong); }
.community-list strong {
  display: block;
  margin-bottom: 8px;
}
.community-list p {
  margin: 0;
  color: var(--muted);
  line-height: 1.75;
}
@media (max-width: 700px) {
  .community-list li {
    grid-template-columns: 1fr;
  }
}
<style scoped>
.page {
  padding: 28px 32px;
}
.page-label {
  color: var(--primary);
  font-weight: 700;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  margin-bottom: 18px;
}
.header-left h1 { margin: 4px 0 0 0 }
.header-controls { display:flex; gap:12px; align-items:center }
.search-input { padding:10px 12px; border-radius:12px; border:1px solid var(--border); width:220px; background:var(--surface-strong) }

.community-list { margin-top: 8px; }
.forum-table { border-radius:12px; overflow:hidden; border:1px solid var(--border); background:var(--surface) }
.forum-row { display:grid; grid-template-columns: 48px 1fr 120px 72px 72px 120px; gap:12px; align-items:center; padding:12px 16px; border-bottom:1px solid var(--border) }
.forum-head { background: linear-gradient(90deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); font-weight:700; color:var(--muted) }
.forum-item { cursor:pointer }
.forum-item:hover { background: linear-gradient(90deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)) }
.col-no { text-align:center; color:var(--muted); width:48px; max-width:48px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.col-title .title-text { display:block }
.title-excerpt { color:var(--muted); font-size:0.92rem; margin-top:6px; max-height:36px; overflow:hidden }
.col-author, .col-views, .col-comments, .col-date { text-align:center; color:var(--muted); font-size:0.92rem }

.field { display:grid; gap:12px; margin-bottom:22px }
.field-row { display:flex; flex-wrap:wrap; gap:18px; align-items:flex-end }
.field.small { flex:1 }
input, textarea { width:100%; padding:14px 16px; border-radius:16px; border:1px solid var(--border); background:var(--surface-strong); resize:vertical }
button { padding:12px 18px; border-radius:12px; border:none; cursor:pointer; font-weight:700; transition: transform 0.16s ease }
button:hover { transform: translateY(-1px) }
.primary { background:var(--primary); color:#fff }
.secondary { background:#fff; color:var(--muted); border:1px solid var(--border) }

@media (max-width: 700px) {
  .page { padding: 20px }
  .search-input { width: 140px }
  .forum-row { grid-template-columns: 56px 1fr 90px 60px 60px 90px; padding:10px }
  .card-content { flex-direction: column; gap:8px }
}
</style>
