<template>
  <main class="page community-new-page">
    <section class="page-header">
      <div>
        <p class="page-label">커뮤니티</p>
        <h1>새 글 작성</h1>
      </div>
    </section>

    <section class="community-form">
      <form @submit.prevent="createPost">
        <div class="field">
          <label>제목</label>
          <input v-model="form.title" type="text" required />
        </div>
        <div class="field">
          <label>내용</label>
          <textarea v-model="form.body" rows="8" required></textarea>
        </div>
        <div class="field-row">
          <div class="field small">
            <label>비밀번호</label>
            <input v-model="form.password" type="password" required />
          </div>
          <div style="display:flex;gap:12px;">
            <button type="submit" class="button primary">등록</button>
            <router-link to="/community" class="button secondary">취소</router-link>
          </div>
        </div>
      </form>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const form = ref({ title: '', body: '', password: '' })

const storedPosts = localStorage.getItem('localhub_posts')
const posts = storedPosts ? JSON.parse(storedPosts) : []

function savePostsArray(arr) {
  localStorage.setItem('localhub_posts', JSON.stringify(arr))
}

function createPost() {
  const newPost = {
    id: Date.now(),
    title: form.value.title,
    body: form.value.body,
    password: form.value.password,
    date: new Date().toISOString().slice(0, 10),
  }
  posts.unshift(newPost)
  savePostsArray(posts)
  try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch(e) {}
  // navigate back to community list
  router.push('/community')
}
</script>

<style scoped>
.page { padding: 28px 32px }
.page-label { color: var(--primary); font-weight:700 }
.community-form { margin-top:18px; padding:20px; border-radius:12px; background:var(--surface); border:1px solid var(--border); max-width:820px; margin-left:auto; margin-right:auto; }
.field { display:grid; gap:12px; margin-bottom:12px }
.field-row { display:flex; gap:12px; align-items:flex-end }
.field.small { flex:1 }
input, textarea { width:100%; padding:12px 14px; border-radius:10px; border:1px solid var(--border); background:var(--surface-strong) }
.primary { background:var(--primary); color:#fff; padding:10px 14px; border-radius:10px; font-weight:700 }
.secondary { background:#fff; color:var(--muted); border:1px solid var(--border); padding:10px 14px; border-radius:10px }
</style>
