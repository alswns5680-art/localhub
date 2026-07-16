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
        <div v-if="!editing" class="detail-grid">
          <article class="detail-main">
            <header class="detail-head">
              <h2 class="post-title">{{ post.title }}</h2>
              <div class="post-sub">
                <div class="author-row">
                  <div class="avatar">{{ (post.author||'익명').slice(0,1) }}</div>
                  <div class="author-info">
                    <div class="author-name">{{ post.author || '익명' }}</div>
                    <div class="meta-row">{{ post.date }} · 조회 {{ post.views || 0 }}</div>
                  </div>
                </div>
                <div class="action-row">
                  <button class="icon-btn" @click="toggleLike">❤️ {{ post.likes || 0 }}</button>
                  <button class="icon-btn" @click="shareLink">🔗 공유</button>
                </div>
              </div>
            </header>

            <section class="post-body">
              <div class="body" v-html="formattedBody"></div>
            </section>

            <div class="comments-section">
              <h3>댓글 ({{ (post.comments||[]).length }})</h3>
              <ul class="comments-list">
                <li v-for="c in post.comments || []" :key="c.id" class="comment-item">
                  <div class="comment-avatar">{{ (c.author||'익명').slice(0,1) || '익' }}</div>
                  <div class="comment-content">
                    <div class="comment-top"><strong>{{ c.author || '익명' }}</strong> <span class="comment-date">{{ c.date }}</span></div>
                    <div class="comment-body">{{ c.body }}</div>
                  </div>
                  <div class="comment-actions-right">
                    <button class="button secondary" @click="deleteComment(c.id)">삭제</button>
                  </div>
                </li>
                <li v-if="!(post.comments || []).length" class="comment-empty">댓글이 없습니다.</li>
              </ul>

              <div class="comment-form">
                <input v-model="newCommentAuthor" class="comment-author-input" placeholder="이름 (필수)" />
                <textarea v-model="newComment" rows="3" placeholder="댓글을 입력하세요"></textarea>
                <input v-model="newCommentPassword" type="password" class="comment-password-input" placeholder="비밀번호 (필수)" />
                <div class="comment-actions"><button class="button primary" @click="addComment">등록</button></div>
              </div>
            </div>
          </article>

          <aside class="detail-side">
            <div class="side-card">
              <h4>글 정보</h4>
              <dl>
                <dt>작성자</dt><dd>{{ post.author || '익명' }}</dd>
                <dt>작성일</dt><dd>{{ post.date }}</dd>
                <dt>조회</dt><dd>{{ post.views || 0 }}</dd>
                <dt>댓글</dt><dd>{{ (post.comments || []).length }}</dd>
              </dl>
              <div class="side-actions">
                <button class="button primary" @click="openPasswordModal('edit')">수정</button>
                <button class="button secondary" @click="openPasswordModal('delete')">삭제</button>
                <button class="button" @click="goList">목록</button>
              </div>
            </div>
          </aside>
        </div>
        <div v-else>
          <div class="edit-card">
            <header class="edit-header">
              <h3>게시글 수정</h3>
              <p class="edit-note">변경 후 저장하세요. 비밀번호를 입력하면 기존 비밀번호가 변경됩니다.</p>
            </header>
            <form class="edit-form" @submit.prevent="saveEdit">
              <div class="field">
                <label>제목</label>
                <input v-model="editForm.title" />
              </div>
              <div class="field">
                <label>내용</label>
                <textarea v-model="editForm.body" rows="8"></textarea>
              </div>
              <div class="field small">
                <label>비밀번호</label>
                <input v-model="editForm.password" type="password" placeholder="기존 비밀번호 유지 또는 새 비밀번호 입력" />
              </div>
              <div class="actions">
                <button class="button primary" type="submit">저장</button>
                <button class="button secondary" type="button" @click="cancelEdit">취소</button>
              </div>
            </form>
          </div>
        </div>
      </template>
      <div v-else>게시글을 찾을 수 없습니다.</div>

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
import { ref, computed, onMounted } from 'vue'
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

function notifyPostsUpdated() {
  try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch(e) {}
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
  notifyPostsUpdated()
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
    try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch(e) {}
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

// increment view count when opened
onMounted(() => {
  if (!post.value) return
  posts.value = posts.value.map((p) => {
    if (Number(p.id) === Number(post.value.id)) {
      return { ...p, views: (p.views || 0) + 1 }
    }
    return p
  })
  savePosts(posts.value)
})

// Likes and utilities
function toggleLike() {
  if (!post.value) return
  posts.value = posts.value.map((p) => {
    if (Number(p.id) === Number(post.value.id)) {
      return { ...p, likes: (p.likes || 0) + 1 }
    }
    return p
  })
  savePosts(posts.value)
  try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch(e) {}
}

function shareLink() {
  const url = `${location.origin}/community/${post.value?.id}`
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      window.alert('링크가 복사되었습니다.')
    })
  } else {
    window.prompt('다음을 복사하세요', url)
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

const formattedBody = computed(() => {
  if (!post.value) return ''
  const raw = escapeHtml(post.value.body || '')
  const withParas = raw.replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br/>')
  return `<p>${withParas}</p>`
})

// Comments
const newComment = ref('')
const newCommentAuthor = ref('')
const newCommentPassword = ref('')
function addComment() {
  if (!newComment.value || !post.value) return
  if (!newCommentAuthor.value || !newCommentAuthor.value.trim()) {
    window.alert('이름을 입력해주세요.')
    return
  }
  if (!newCommentPassword.value || !newCommentPassword.value.trim()) {
    window.alert('비밀번호를 입력해주세요.')
    return
  }
  const comment = { id: Date.now(), author: newCommentAuthor.value.trim(), body: newComment.value, password: newCommentPassword.value, date: new Date().toISOString().slice(0,10) }
  posts.value = posts.value.map((p) => {
    if (Number(p.id) === Number(post.value.id)) {
      const next = { ...p, comments: [...(p.comments||[]), comment] }
      return next
    }
    return p
  })
  savePosts(posts.value)
  try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch(e) {}
  newComment.value = ''
  newCommentAuthor.value = ''
  newCommentPassword.value = ''
}

function deleteComment(commentId) {
  if (!post.value) return
  const comment = (post.value.comments || []).find(c => c.id === commentId)
  if (!comment) return
  // if comment has password, prompt for it
  if (comment.password) {
    const pwd = window.prompt('댓글 비밀번호를 입력하세요:')
    if (pwd === null) return // cancelled
    if (String(pwd) !== String(comment.password)) {
      window.alert('비밀번호가 일치하지 않습니다.')
      return
    }
  } else if (!window.confirm('댓글을 삭제하시겠습니까?')) {
    return
  }
  posts.value = posts.value.map((p) => {
    if (Number(p.id) === Number(post.value.id)) {
      const next = { ...p, comments: (p.comments || []).filter(c => c.id !== commentId) }
      return next
    }
    return p
  })
  savePosts(posts.value)
  try { window.dispatchEvent(new Event('localhub_posts_updated')) } catch(e) {}
  window.alert('댓글이 삭제되었습니다.')
}
</script>

<style scoped>
.page { padding: 28px 32px; }
.page-label { color: var(--primary); font-weight:700 }
.page-header { display:flex; gap:12px; align-items:center }

/* 중앙 정렬 및 최대 너비 제한으로 가독성 개선 */
.detail-card { margin:18px auto; border-radius:12px; overflow:hidden; border:1px solid var(--border); background:var(--surface); max-width:980px; }
.detail-grid { display:grid; grid-template-columns: 1fr 280px; gap:20px; align-items:start; padding:24px }
.detail-main { background: var(--surface); padding: 18px; border-radius: 10px }
.detail-side { display:flex; flex-direction:column; gap:12px }
.side-card { background:var(--surface); border:1px solid var(--border); padding:14px; border-radius:10px }
.side-card h4 { margin:0 0 10px 0; font-size:1rem }
dl { display:flex; flex-direction:column; gap:8px; margin:0 0 12px 0 }
dt { color:var(--muted); font-size:0.9rem }
dd { margin:0; font-weight:600 }
.post-title { margin:0 0 10px; font-size:1.25rem }
.post-sub { display:flex; justify-content:space-between; align-items:center; gap:12px }
.author-row { display:flex; gap:12px; align-items:center }
.avatar { width:44px; height:44px; border-radius:8px; background:var(--primary); color:#fff; display:grid; place-items:center; font-weight:700 }
.author-info .author-name { font-weight:700 }
.meta-row { color:var(--muted); font-size:0.92rem }
.action-row { display:flex; gap:8px }

/* 아이콘 버튼 스타일 개선 */
.icon-btn { background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.02)); border:1px solid transparent; padding:8px 12px; border-radius:10px; cursor:pointer; display:inline-flex; gap:8px; align-items:center; font-weight:600 }
.icon-btn:hover { transform:translateY(-1px); box-shadow:0 6px 18px rgba(2,6,23,0.06) }

.post-body { padding-top:14px; padding-bottom:8px }
.body { white-space:pre-wrap; line-height:1.8 }

/* 버튼 디자인 통일: 기본, primary, secondary */
.button { padding:10px 14px; border-radius:10px; font-weight:600; border:1px solid transparent; background:transparent; cursor:pointer }
.button:hover { transform: translateY(-1px) }
.primary { background:var(--primary); color:#fff; padding:10px 14px; border-radius:10px; box-shadow: 0 8px 24px rgba(59,130,246,0.12); }
.primary:active { transform: translateY(0) }
.secondary { background:#fff; color:#334155; border:1px solid var(--border); padding:10px 14px; border-radius:10px }

.actions { display:flex; gap:12px; margin-top:12px }

.comments-section { margin-top:18px }
.comments-list { list-style:none; margin:12px 0 0 0; padding:0; display:grid; gap:12px }
.comment-item { display:flex; gap:12px; align-items:flex-start; padding:12px; background:#fff; border-radius:8px; border:1px solid var(--border) }
.comment-avatar { width:36px; height:36px; border-radius:8px; background:var(--surface-strong); display:grid; place-items:center; color:var(--muted); font-weight:700 }
.comment-content { flex:1 }
.comment-top { display:flex; gap:8px; align-items:center }
.comment-date { color:var(--muted); font-size:0.86rem }
.comment-body { margin-top:6px; color:var(--text) }
.comment-empty { color:var(--muted); padding:12px }
.comment-form textarea { width:100%; padding:12px; border-radius:8px; border:1px solid var(--border); resize:vertical }
.comment-actions { margin-top:8px; display:flex; justify-content:flex-end }
.comment-author-input { width:100%; padding:10px 12px; border-radius:8px; border:1px solid var(--border); margin-bottom:8px }
.comment-password-input { width:100%; padding:10px 12px; border-radius:8px; border:1px solid var(--border); margin-bottom:8px }
.comment-actions-right { display:flex; align-items:center }
.comment-actions-right .button { padding:6px 10px }

/* Modal styles */
.modal-backdrop { position: fixed; inset: 0; display: grid; place-items: center; background: rgba(2,6,23,0.45); z-index: 60 }
.modal { width: 100%; max-width: 480px; background: var(--surface); padding: 22px; border-radius: 12px }
.modal h3 { margin: 0 0 8px 0 }
.modal-desc { color: var(--muted); margin-bottom: 12px }
.modal input { width:100%; padding:10px 12px; border-radius:8px; border:1px solid var(--border); margin-bottom:8px }
.modal-error { color: #b91c1c; margin-bottom:8px }
.modal-actions { display:flex; gap:12px; justify-content:flex-end }

/* Edit card styles */
.edit-card { background: var(--surface); border:1px solid var(--border); padding:18px; border-radius:12px; box-shadow: 0 10px 30px rgba(2,6,23,0.04); }
.edit-header { margin-bottom:12px }
.edit-header h3 { margin:0; font-size:1.125rem }
.edit-note { margin:6px 0 0; color:var(--muted); font-size:0.92rem }
.edit-form .field { margin-bottom:12px; display:flex; flex-direction:column }
.edit-form label { font-weight:600; margin-bottom:8px; color:var(--muted); font-size:0.95rem }
.edit-form input, .edit-form textarea { padding:12px; border-radius:10px; border:1px solid var(--border); background:var(--surface-strong); font-size:0.98rem }
.edit-form textarea { min-height:160px; resize:vertical }
.actions { display:flex; gap:10px; justify-content:flex-end; margin-top:10px }
.actions .primary { min-width:110px }

@media (max-width:980px) {
  .detail-card { margin:18px 16px }
  .detail-grid { grid-template-columns: 1fr }
  .detail-side { order:2 }
  .edit-card { width:100% }
}
</style>
