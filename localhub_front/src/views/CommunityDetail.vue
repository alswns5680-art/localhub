<template>
  <main class="page community-detail-page">
    <section class="page-header">
      <div>
        <p class="page-label">커뮤니티</p>
        <h1>게시글 상세</h1>
      </div>
    </section>

    <section class="detail-card">
      <template v-if="post">
        <div v-if="!editing">
          <h2>{{ post.title }}</h2>
          <p class="meta">작성일: {{ post.date }}</p>
          <div class="body">{{ post.body }}</div>
        </div>
        <div v-else>
          <div class="field"><label>제목</label><input v-model="editForm.title" /></div>
          <div class="field"><label>내용</label><textarea v-model="editForm.body" rows="6"></textarea></div>
          <div class="field small"><label>비밀번호</label><input v-model="editForm.password" /></div>
        </div>
      </template>
      <div v-else>게시글을 찾을 수 없습니다.</div>

      <div class="actions" v-if="post">
        <div v-if="!editing">
          <button class="button primary" @click="onEdit">수정</button>
          <button class="button secondary" @click="onDelete">삭제</button>
          <router-link to="/community" class="button">목록으로</router-link>
        </div>
        <div v-else>
          <button class="button primary" @click="saveEdit">저장</button>
          <button class="button secondary" @click="cancelEdit">취소</button>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))

const stored = localStorage.getItem('localhub_posts')
const posts = ref(stored ? JSON.parse(stored) : [])
const post = computed(() => posts.value.find((p) => Number(p.id) === id.value))

function savePosts(arr) {
  localStorage.setItem('localhub_posts', JSON.stringify(arr))
}

const editing = ref(false)
const editForm = ref({ title: '', body: '', password: '' })

function onDelete() {
  if (!post.value) return
  const input = window.prompt('삭제하려면 비밀번호를 입력하세요:')
  if (input === null) return
  if (String(input) !== String(post.value.password)) {
    window.alert('비밀번호가 일치하지 않습니다.')
    return
  }
  const remaining = posts.value.filter((p) => Number(p.id) !== Number(post.value.id))
  savePosts(remaining)
  router.push('/community')
}

function onEdit() {
  if (!post.value) return
  const input = window.prompt('수정하려면 비밀번호를 입력하세요:')
  if (input === null) return
  if (String(input) !== String(post.value.password)) {
    window.alert('비밀번호가 일치하지 않습니다.')
    return
  }
  // enter edit mode
  editForm.value.title = post.value.title
  editForm.value.body = post.value.body
  editForm.value.password = post.value.password
  editing.value = true
}

function saveEdit() {
  if (!post.value) return
  // update post in posts array
  posts.value = posts.value.map((p) => {
    if (Number(p.id) === Number(post.value.id)) {
      return {
        ...p,
        title: editForm.value.title,
        body: editForm.value.body,
        password: editForm.value.password,
      }
    }
    return p
  })
  savePosts(posts.value)
  editing.value = false
  // refresh route to reload computed post
  router.replace({ path: `/community/${post.value.id}` })
}

function cancelEdit() {
  editing.value = false
}
</script>

<style scoped>
.page { padding: 28px 32px; }
.page-label { color: var(--primary); font-weight:700 }
.detail-card { margin-top:18px; padding:28px; border-radius:18px; background:var(--surface); }
.meta { color:var(--muted); margin-bottom:12px }
.body { white-space:pre-wrap; line-height:1.8 }
.actions { display:flex; gap:12px; margin-top:18px }
.primary { background:var(--primary); color:#fff; padding:10px 14px; border-radius:10px }
.secondary { background:#f8fafc; color:#334155; border:1px solid var(--border); padding:10px 14px; border-radius:10px }
.button { padding:10px 14px; border-radius:10px }
</style>
