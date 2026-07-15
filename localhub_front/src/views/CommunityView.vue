<template>
  <main class="page community-page">
    <section class="page-header">
      <div>
        <p class="page-label">커뮤니티</p>
        <h1>익명 게시판</h1>
      </div>
    </section>

    <section class="community-actions">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;">
        <h2>게시글 목록</h2>
        <router-link to="/community/new" class="button primary">글쓰기</router-link>
      </div>
    </section>

    <section class="community-list">
      <ul>
        <li v-for="post in posts" :key="post.id" class="post-item" @click="goDetail(post.id)">
          <div>
            <strong class="post-title">{{ post.title }}</strong>
            <p>{{ post.body }}</p>
          </div>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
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
      date: '2026-07-10',
    },
    {
      id: 2,
      title: '주말 나들이 코스',
      body: '날씨 좋은 주말에 가기 좋은 코스 추천해요.',
      password: '2222',
      date: '2026-07-12',
    },
    {
      id: 3,
      title: '영도 다리 야경',
      body: '영도 다리 근처 사진 스팟 공유합니다.',
      password: '3333',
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
</style>
