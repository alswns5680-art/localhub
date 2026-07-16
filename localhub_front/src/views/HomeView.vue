<template>
  <main class="page home-page">
    <section class="hero-section">
      <div class="hero-content">
        <p class="hero-label">부산 로컬 여행 플랫폼</p>
        <h1>온나와 함께 부산을 발견하세요</h1>
        <p>여행 정보, 추천 코스, 커뮤니티, AI 챗봇까지 하나로 연결된 관광 가이드.</p>
        <div class="hero-actions">
          <router-link to="/travel" class="button primary">여행 정보 보기</router-link>
          <router-link to="/community" class="button secondary">커뮤니티 보기</router-link>
        </div>
      </div>
      <div class="hero-image">
        <div class="image-slideshow">
          <div class="slideshow-container">
              <template v-if="courseImages.length > 0">
                <img
                  v-for="(src, idx) in courseImages"
                  :key="idx"
                  :src="src"
                  :alt="(currentCourse && currentCourse.title) || ('부산 여행 이미지 ' + (idx+1))"
                  :class="['slideshow-image', { active: idx === currentImageIndex }]"
                  loading="lazy"
                  aria-hidden="false"
                />
                <div class="slideshow-arrow prev" @click="prevImage" role="button" tabindex="0" aria-label="이전 이미지">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z" fill="currentColor"/></svg>
                </div>
                <div class="slideshow-arrow next" @click="nextImage" role="button" tabindex="0" aria-label="다음 이미지">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.59 7.41L13.17 12l-4.58 4.59L10 18l6-6-6-6z" fill="currentColor"/></svg>
                </div>
              </template>
              <div v-else class="image-card-empty">부산 여행 이미지</div>
            </div>
          
          <!-- 슬라이드 네비게이터 -->
          <div v-if="courseImages.length > 1" class="slideshow-indicators">
            <button 
              v-for="(_, idx) in courseImages" 
              :key="idx"
              :class="['indicator', { active: idx === currentImageIndex }]"
              @click="currentImageIndex = idx"
              :aria-label="`이미지 ${idx + 1}`"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 추천 카테고리 섹션 삭제 -->

    <section class="preview-section">
      <div class="preview-block">
        <div class="section-title">
          <h3>인기 장소</h3>
          <span class="title-sub">부산에서 많이 찾는 여행지를 빠르게 확인하세요</span>
        </div>
      </div>
      <div class="preview-grid">
        <div
          v-for="(item, idx) in shuffledPopular"
          :key="item.contentid"
          class="preview-card animated-card"
          :style="{ animationDelay: (idx * 80) + 'ms' }"
          @click="handlePopularClick(item)"
          role="button"
          tabindex="0"
          @keydown.enter="handlePopularClick(item)"
        >
          <div class="preview-image" tabindex="0">
            <img
              v-if="item.firstimage || item.firstimage2"
              :src="item.firstimage || item.firstimage2"
              :alt="item.title"
              loading="lazy"
            />
            <div v-else class="image-placeholder">이미지 없음</div>
            <span class="image-badge">{{ item.categoryLabel || item.contentType || '기타' }}</span>
          </div>
          <div class="preview-info">
            <h4>{{ item.title }}</h4>
            <p>{{ item.categoryLabel || item.contentType || '' }}</p>
          </div>
        </div>
      </div>
      <div class="more-button-wrap">
        <router-link to="/travel" class="more-button">인기 장소 더보기</router-link>
      </div>
    </section>

    <section class="community-preview">
      <div class="preview-header">
        <h3>커뮤니티 최신 글</h3>
        <router-link to="/community" class="link">더보기</router-link>
      </div>
      <ul class="community-cards">
        <li v-for="post in communityPosts" :key="post.id" class="community-card" @click.prevent="goDetail(post.id)">
          <div class="card-left">
            <div class="thumb">{{ (post.author||'익명').slice(0,1) }}</div>
          </div>
          <div class="card-body">
            <strong class="card-title">{{ post.title }}</strong>
            <p class="card-excerpt">{{ post.body ? (post.body.length>80? post.body.slice(0,80)+'…': post.body) : '' }}</p>
            <div class="card-meta">
              <span class="date">{{ post.date }}</span>
              <span class="comments">댓글 {{ (post.comments||[]).length }}</span>
              <span class="likes">♥ {{ post.likes || 0 }}</span>
            </div>
          </div>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTourData } from '@/composables/useTourData'

const { categoryList, courseItems } = useTourData()

const categories = categoryList
// 여행코스 카테고리 id (없으면 '25' 사용)
const travelCourseCategoryId = computed(() => {
  const found = categories.find((c) => c.label === '여행코스')
  return String(found?.id || '25')
})
const shuffledPopular = ref([])
const router = useRouter()

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function samplePopular(count = 6) {
  const items = Array.isArray(courseItems) ? [...courseItems] : Array.from(courseItems || [])
  // 이미지가 없는 항목은 제외
  const withImages = items.filter((it) => it && (it.firstimage || it.firstimage2))
  if (!withImages || withImages.length === 0) {
    shuffledPopular.value = []
    return
  }
  const shuffled = shuffleArray(withImages)
  shuffledPopular.value = shuffled.slice(0, Math.min(count, shuffled.length))
}

const currentImageIndex = ref(0)
let slideTimer = null

function prevImage() {
  if (!courseImages.value || courseImages.value.length === 0) return
  currentImageIndex.value = (currentImageIndex.value - 1 + courseImages.value.length) % courseImages.value.length
  restartTimer()
}

function nextImage() {
  if (!courseImages.value || courseImages.value.length === 0) return
  currentImageIndex.value = (currentImageIndex.value + 1) % courseImages.value.length
  restartTimer()
}

function startSlideTimer() {
  clearSlideTimer()
  if (courseImages.value && courseImages.value.length > 1) {
    slideTimer = setInterval(() => {
      currentImageIndex.value = (currentImageIndex.value + 1) % courseImages.value.length
    }, 3500)
  }
}

function clearSlideTimer() {
  if (slideTimer) {
    clearInterval(slideTimer)
    slideTimer = null
  }
}

function restartTimer() {
  clearSlideTimer()
  // small delay before restarting for better UX
  slideTimer = setTimeout(() => {
    startSlideTimer()
  }, 800)
}

// 모든 여행코스 이미지 추출 — 각 장소당 첫 번째 이미지만 사용하고 중복 URL 제거
const courseImages = computed(() => {
  const images = []
  const seen = new Set()
  courseItems.forEach((course) => {
    const img = course.firstimage || course.firstimage2
    if (img && !seen.has(img)) {
      seen.add(img)
      images.push(img)
    }
  })
  return images
})

// 현재 이미지의 코스 정보
const currentCourse = computed(() => {
  if (courseImages.value.length === 0) return null
  
  let imageCount = 0
  for (let course of courseItems) {
    const img = course.firstimage || course.firstimage2
    if (img) {
      if (imageCount === currentImageIndex.value) return course
      imageCount++
    }
  }
  return courseItems[0]
})

const communityPosts = ref([])

function goDetail(id) {
  if (!id) return
  router.push(`/community/${id}`)
}

function loadCommunityPosts() {
  try {
    const raw = localStorage.getItem('localhub_posts')
    const arr = raw ? JSON.parse(raw) : []
    // sort by date desc and take latest 3
    communityPosts.value = (arr || []).slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).slice(0,3)
  } catch (e) {
    communityPosts.value = []
  }
}

onMounted(() => {
  loadCommunityPosts()
  window.addEventListener('localhub_posts_updated', loadCommunityPosts)
})

onUnmounted(() => {
  window.removeEventListener('localhub_posts_updated', loadCommunityPosts)
})

// 자동 슬라이드 설정
// watch courseItems and initialize sampling once data is available
watch(
  () => courseItems && courseItems.length,
  (len) => {
    if (len > 0) samplePopular(6)
  },
  { immediate: true }
)

  // 인기 장소 클릭 시: 선택한 장소를 기억하고 여행 정보 페이지로 이동
  function handlePopularClick(item) {
    if (!item || !item.contentid) return
    router.push({
      path: '/travel',
      query: {
        category: travelCourseCategoryId.value,
        place: String(item.contentid)
      }
    })
  }

onMounted(() => {
  startSlideTimer()
})

// 정리
onUnmounted(() => {
  clearSlideTimer()
})
</script>

<style scoped>
.page {
  padding: 28px 32px 40px;
}
.hero-section {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 28px;
  align-items: center;
  margin-bottom: 40px;
  padding: 32px;
  border-radius: 30px;
  background: linear-gradient(135deg, #eef4ff 0%, #ffffff 100%);
  box-shadow: 0 22px 50px rgba(15,23,42,0.08);
  position: relative;
  z-index: 2;
}
.hero-content h1 {
  margin: 0;
  font-size: clamp(2.4rem, 4vw, 3.4rem);
  line-height: 1.05;
  letter-spacing: -0.04em;
}
.hero-content p {
  max-width: 540px;
  color: var(--muted);
  line-height: 1.8;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 24px;
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 140px;
  padding: 14px 20px;
  border-radius: 16px;
  font-weight: 700;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.button:hover {
  transform: translateY(-1px);
}
.primary {
  background: var(--primary);
  color: #fff;
}
.secondary {
  background: #fff;
  color: #475569;
  border: 1px solid rgba(15,23,42,0.08);
}

.hero-image {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 360px;
}

.image-slideshow {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 360px;
  border-radius: 28px;
  overflow: hidden;
  background: linear-gradient(180deg, #dbe8ff 0%, #fff 100%);
}

.slideshow-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.slideshow-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  animation: slideInAnimation 0.6s ease-in-out;
}

@keyframes slideInAnimation {
  from {
    opacity: 0;
    transform: translateX(10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.image-card-empty {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: #94a3b8;
  font-weight: 700;
  background: linear-gradient(180deg, #dbe8ff 0%, #fff 100%);
}

.slideshow-indicators {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 12;
  pointer-events: auto;
}

.indicator {
  width: 14px;
  height: 14px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.14);
  background: rgba(255,255,255,0.08);
  cursor: pointer;
  transition: transform 180ms ease, box-shadow 180ms ease, background 180ms ease;
  padding: 0;
  box-shadow: 0 4px 12px rgba(2,6,23,0.08);
}

.indicator:hover {
  transform: scale(1.18);
  background: rgba(255,255,255,0.18);
  box-shadow: 0 8px 22px rgba(2,6,23,0.12);
}

.indicator.active {
  transform: scale(1.28);
  background: var(--primary, #2563eb);
  box-shadow: 0 10px 30px rgba(37,99,235,0.18);
  border-color: rgba(255,255,255,0.9);
}

/* 이미지 레이어링 + 크로스페이드 */
.slideshow-container {
  position: relative;
}

.slideshow-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.03);
  transition: opacity 600ms cubic-bezier(.2,.9,.3,1), transform 700ms cubic-bezier(.2,.9,.3,1);
  will-change: opacity, transform;
}

.slideshow-image.active {
  opacity: 1;
  transform: scale(1);
  z-index: 4;
}

/* 화살표 버튼 */
.slideshow-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(2,6,23,0.56);
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow: 0 12px 30px rgba(2,6,23,0.32);
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  z-index: 16;
  user-select: none;
  transition: transform 180ms ease, box-shadow 180ms ease, background 180ms ease;
  backdrop-filter: blur(6px);
}

.slideshow-arrow svg { width:22px; height:22px; display:block }

.slideshow-arrow.prev { left: 14px }
.slideshow-arrow.next { right: 14px }

.slideshow-arrow:hover { transform: translateY(-50%) scale(1.06); box-shadow: 0 18px 40px rgba(2,6,23,0.36) }
.slideshow-arrow:focus { outline: 3px solid rgba(59,130,246,0.18); outline-offset: 2px }
.slideshow-arrow:active { transform: translateY(-50%) scale(0.98) }

@media (max-width: 880px) {
  .slideshow-arrow { width: 40px; height: 40px; font-size: 18px }
  .slideshow-indicators { bottom: 12px }
  .indicator { width: 12px; height:12px }
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 40px;
}
.category-section {
  margin-bottom: 40px;
}
.category-section h2 {
  margin: 0 0 20px 0;
}
.category-card {
  padding: 24px 16px;
  border-radius: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.category-card:hover {
  transform: translateY(-3px);
  border-color: rgba(0,71,255,0.18);
  box-shadow: 0 14px 30px rgba(15,23,42,0.06);
}
.preview-section {
  margin-bottom: 40px;
}
.preview-block {
  margin-bottom: 20px;
}
.preview-block h3 {
  margin: 0 0 8px 0;
}
.preview-block p {
  margin: 0;
  color: var(--muted);
}
    .preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 22px;
  padding-right: 0;
}
.preview-card {
  border-radius: 24px;
  overflow: hidden;
  background: var(--surface);
  box-shadow: 0 18px 42px rgba(15,23,42,0.06);
}
.animated-card {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeUp 360ms ease forwards;
}
.preview-card:hover {
  transform: translateY(-6px) scale(1.02);
  box-shadow: 0 26px 60px rgba(15,23,42,0.12);
}
.preview-card:active {
  transform: translateY(-6px) scale(1.02);
}
.preview-image {
  height: 180px;
  background: #eef4ff;
  display: grid;
  place-items: center;
  color: #94a3b8;
  position: relative;
  overflow: hidden;
}
.preview-image img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}

.image-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--primary);
  color: #fff;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  box-shadow: 0 6px 18px rgba(0,0,0,0.08);
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.section-title h3 {
  margin: 0;
  font-size: 1.5rem;
  background: linear-gradient(90deg, var(--primary), var(--accent));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.title-sub {
  color: var(--muted);
  font-size: 0.95rem;
}
.image-placeholder {
  width: 100%;
  height: 180px;
  display: grid;
  place-items: center;
  color: #94a3b8;
  background: #eef4ff;
}
.preview-info {
  padding: 22px;
}
.preview-info h4 {
  margin: 0 0 10px;
  font-size: 1.05rem;
}

@keyframes fadeUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.preview-info p {
  margin: 0;
  color: var(--muted);
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.preview-header h3 {
  margin: 0;
}
.link {
  color: var(--primary);
  font-weight: 700;
}
.more-button-wrap {
  display: flex;
  justify-content: center;
  margin-top: 18px;
}
.more-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 26px;
  border-radius: 14px;
  background: var(--primary);
  color: #fff;
  font-weight: 800;
  box-shadow: 0 18px 40px rgba(2,6,23,0.12);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.more-button:hover {
  transform: translateY(-4px);
  box-shadow: 0 28px 60px rgba(2,6,23,0.16);
}
.community-preview ul { list-style: none; margin: 0; padding: 0 }
.community-cards { list-style:none; margin:0; padding:0; display:grid; gap:10px }
.community-card { display:flex; gap:12px; align-items:flex-start; padding:10px; border-radius:10px; background:var(--surface-strong); cursor:pointer }
.card-left .thumb { width:54px; height:54px; border-radius:10px; background:var(--primary); color:#fff; display:grid; place-items:center; font-weight:700 }
.card-body .card-title { display:block; margin-bottom:6px }
.card-excerpt { margin:0 0 8px; color:var(--muted); font-size:0.95rem }
.card-meta { display:flex; gap:12px; color:var(--muted); font-size:0.9rem }
.community-preview strong { display: block }
.community-preview span { color: var(--muted) }
@media (max-width: 960px) {
  .hero-section { grid-template-columns: 1fr; }
  .category-grid, .preview-grid { grid-template-columns: 1fr 1fr; }
  .image-slideshow { min-height: 280px; }
}
@media (max-width: 680px) {
  .hero-section { padding: 24px; }
  .category-grid, .preview-grid { grid-template-columns: 1fr; }
  .image-slideshow { min-height: 240px; }
}
</style>
