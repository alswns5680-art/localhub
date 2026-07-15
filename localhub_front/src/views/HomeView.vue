<template>
  <main class="page home-page">
    <section class="hero-section">
      <div class="hero-content">
        <p class="hero-label">부산 로컬 여행 플랫폼</p>
        <h1>LocalHub와 함께 부산을 발견하세요</h1>
        <p>여행 정보, 추천 코스, 커뮤니티, AI 챗봇까지 하나로 연결된 관광 가이드.</p>
        <div class="hero-actions">
          <router-link to="/travel" class="button primary">여행 정보 보기</router-link>
          <router-link to="/community" class="button secondary">커뮤니티 보기</router-link>
        </div>
      </div>
      <div class="hero-image">
        <div class="image-card">부산 여행 이미지</div>
      </div>
    </section>

    <section class="category-section">
      <h2>추천 카테고리</h2>
      <div class="category-grid">
        <div class="category-card" v-for="category in categories" :key="category.id">
          <p>{{ category.label }}</p>
        </div>
      </div>
    </section>

    <section class="preview-section">
      <div class="preview-block">
        <h3>인기 장소</h3>
        <p>부산에서 가장 많이 찾는 여행지를 빠르게 확인하세요.</p>
      </div>
      <div class="preview-grid">
        <div class="preview-card" v-for="item in popularPlaces" :key="item.contentid">
          <div class="preview-image">
            <img
              v-if="item.firstimage || item.firstimage2"
              :src="item.firstimage || item.firstimage2"
              :alt="item.title"
            />
            <div v-else class="image-placeholder">이미지 없음</div>
          </div>
          <div class="preview-info">
            <h4>{{ item.title }}</h4>
            <p>{{ item.cat2 }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="community-preview">
      <div class="preview-header">
        <h3>커뮤니티 최신 글</h3>
        <router-link to="/community" class="link">더보기</router-link>
      </div>
      <ul>
        <li v-for="post in communityPosts" :key="post.id">
          <strong>{{ post.title }}</strong>
          <span>{{ post.date }}</span>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { useTourData } from '@/composables/useTourData'

const { categoryList, courseRecommendations } = useTourData()

const categories = categoryList
const popularPlaces = courseRecommendations

const communityPosts = [
  { id: 1, title: '부산 맛집 추천해주세요', date: '2026-07-14' },
  { id: 2, title: '해운대 근처 볼거리 질문', date: '2026-07-13' },
]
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
.hero-image .image-card {
  height: 100%;
  min-height: 360px;
  border-radius: 28px;
  background: linear-gradient(180deg, #dbe8ff 0%, #fff 100%);
  display: grid;
  place-items: center;
  color: #94a3b8;
  font-weight: 700;
}
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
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
.preview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}
.preview-card {
  border-radius: 24px;
  overflow: hidden;
  background: var(--surface);
  box-shadow: 0 18px 42px rgba(15,23,42,0.06);
}
.preview-image {
  height: 180px;
  background: #eef4ff;
  display: grid;
  place-items: center;
  color: #94a3b8;
}
.preview-image img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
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
.preview-info p {
  margin: 0;
  color: var(--muted);
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.link {
  color: var(--primary);
  font-weight: 700;
}
.community-preview ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.community-preview li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid #eceff7;
}
.community-preview strong {
  display: block;
}
.community-preview span {
  color: var(--muted);
}
@media (max-width: 960px) {
  .hero-section { grid-template-columns: 1fr; }
  .category-grid, .preview-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 680px) {
  .hero-section { padding: 24px; }
  .category-grid, .preview-grid { grid-template-columns: 1fr; }
}
</style>
