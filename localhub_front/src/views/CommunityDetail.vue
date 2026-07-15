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
          <button class="button primary" @click="openPasswordModal('edit')">수정</button>
          <button class="button secondary" @click="openPasswordModal('delete')">삭제</button>
          <button class="button" @click="goList">목록으로</button>
        </div>
        <div v-else>
          <button class="button primary" @click="saveEdit">저장</button>
          <button class="button secondary" @click="cancelEdit">취소</button>
        </div>
      </div>

      <!-- Password confirmation modal -->
      <div v-if="showModal" class="modal-backdrop">
        <div class="modal">
          <h3>{{ modalTitle }}</h3>
          <p v-if="modalDesc" class="modal-desc">{{ modalDesc }}</p>
          <input type="password" v-model="modalPassword" placeholder="비밀번호를 입력하세요" />
          <div class="modal-error" v-if="modalError">{{ modalError }}</div>
          <div class="modal-actions">
            <button class="button primary" @click="confirmModal">확인</button>
            <button class="button secondary" @click="closeModal">취소</button>
          </div>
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
  // opens modal flow
  openPasswordModal('delete')
}

function onEdit() {
  // opens modal flow
  openPasswordModal('edit')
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

// Modal state and handlers
const showModal = ref(false)
const modalAction = ref('')
const modalPassword = ref('')
const modalError = ref('')
const modalTitle = computed(() => (modalAction.value === 'delete' ? '게시글 삭제' : '게시글 수정'))
const modalDesc = computed(() => (modalAction.value === 'delete' ? '삭제하려면 비밀번호를 입력하세요.' : '수정을 위해 비밀번호를 입력하세요.'))

function openPasswordModal(action) {
  modalAction.value = action
  modalPassword.value = ''
  modalError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  modalPassword.value = ''
  modalError.value = ''
}

function confirmModal() {
  if (!post.value) { closeModal(); return }
  if (String(modalPassword.value) !== String(post.value.password)) {
    modalError.value = '비밀번호가 일치하지 않습니다.'
    return
  }
  // password correct
  if (modalAction.value === 'delete') {
    const remaining = posts.value.filter((p) => Number(p.id) !== Number(post.value.id))
    savePosts(remaining)
    closeModal()
    router.push('/community')
    return
  }
  if (modalAction.value === 'edit') {
    // enter edit mode
    editForm.value.title = post.value.title
    editForm.value.body = post.value.body
    editForm.value.password = post.value.password
    editing.value = true
    closeModal()
    return
  }
}

function goList() {
  router.push('/community')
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

/* Modal styles */
.modal-backdrop {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(2,6,23,0.45);
  z-index: 60;
}
.modal {
  width: 100%;
  max-width: 480px;
  background: var(--surface);
  padding: 22px;
  border-radius: 12px;
  box-shadow: 0 18px 50px rgba(2,6,23,0.25);
}
.modal h3 { margin: 0 0 8px 0 }
.modal-desc { color: var(--muted); margin-bottom: 12px }
.modal input { width:100%; padding:10px 12px; border-radius:8px; border:1px solid var(--border); margin-bottom:8px }
.modal-error { color: #b91c1c; margin-bottom:8px }
.modal-actions { display:flex; gap:12px; justify-content:flex-end }
</style>
