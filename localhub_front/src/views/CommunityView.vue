<template>
  <main class="page community-page">
    <section class="page-header">
      <div>
        <p class="page-label">커뮤니티</p>
        <h1>익명 게시판</h1>
      </div>
    </section>

    <section class="community-form">
      <h2>새 글 작성</h2>
      <form @submit.prevent="createPost">
        <div class="field">
          <label>제목</label>
          <input v-model="form.title" type="text" required />
        </div>
        <div class="field">
          <label>내용</label>
          <textarea v-model="form.body" rows="4" required></textarea>
        </div>
        <div class="field-row">
          <div class="field small">
            <label>비밀번호</label>
            <input v-model="form.password" type="password" required />
          </div>
          <button type="submit" class="button primary">등록</button>
        </div>
      </form>
    </section>

    <section class="community-list">
      <h2>게시글 목록</h2>
      <ul>
        <li v-for="post in posts" :key="post.id">
          <div>
            <strong>{{ post.title }}</strong>
            <p>{{ post.body }}</p>
          </div>
          <button class="button secondary" @click="removePost(post.id)">삭제</button>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'

const storedPosts = localStorage.getItem('localhub_posts')
const posts = ref(storedPosts ? JSON.parse(storedPosts) : [])

const form = ref({ title: '', body: '', password: '' })

function savePosts() {
  localStorage.setItem('localhub_posts', JSON.stringify(posts.value))
}

function createPost() {
  const newPost = {
    id: Date.now(),
    title: form.value.title,
    body: form.value.body,
    password: form.value.password,
    date: new Date().toISOString().slice(0, 10),
  }
  posts.value.unshift(newPost)
  savePosts()
  form.value = { title: '', body: '', password: '' }
}

function removePost(id) {
  posts.value = posts.value.filter((post) => post.id !== id)
  savePosts()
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
