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
  padding: 24px;
}
.page-label {
  color: #0036cc;
  font-weight: 700;
}
.community-form,
.community-list {
  margin-bottom: 32px;
  background: #fff;
  border-radius: 20px;
  padding: 24px;
  border: 1px solid #ececec;
}
.field {
  display: grid;
  gap: 10px;
  margin-bottom: 18px;
}
.field-row {
  display: flex;
  gap: 16px;
  align-items: flex-end;
}
.field.small {
  flex: 1;
}
input,
textarea {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #ddd;
}
button {
  padding: 12px 20px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}
.primary {
  background: #0047ff;
  color: white;
}
.secondary {
  background: #f3f3f3;
}
.community-list ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.community-list li {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-start;
  padding: 18px 0;
  border-bottom: 1px solid #f0f0f0;
}
</style>
