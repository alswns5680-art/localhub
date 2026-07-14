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
          <div class="preview-image">이미지</div>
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
const categories = [
  { id: '12', label: '관광지' },
  { id: '14', label: '문화시설' },
  { id: '15', label: '축제/공연' },
  { id: '32', label: '숙박' },
  { id: '38', label: '쇼핑' },
  { id: '28', label: '레포츠' },
  { id: '39', label: '음식점' },
  { id: '25', label: '여행코스' },
]

const popularPlaces = [
  { contentid: '2610457', title: '부산의 가을은 영화로 들썩인다', cat2: '여행코스' },
  { contentid: '2605959', title: '열정, 젊음, 시원함이 있는 밤바다 여행', cat2: '여행코스' },
  { contentid: '2037531', title: '지하철 타고 돌아보는 부산 시간여행', cat2: '여행코스' },
]

const communityPosts = [
  { id: 1, title: '부산 맛집 추천해주세요', date: '2026-07-14' },
  { id: 2, title: '해운대 근처 볼거리 질문', date: '2026-07-13' },
]
</script>

<style scoped>
.page {
  padding: 24px;
}
.hero-section {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 24px;
  align-items: center;
  margin-bottom: 36px;
}
.hero-label {
  color: #0036cc;
  font-weight: 700;
  margin-bottom: 12px;
}
.hero-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}
.button {
  padding: 12px 20px;
  border-radius: 10px;
  text-decoration: none;
  color: #fff;
}
.primary {
  background: #0047ff;
}
.secondary {
  background: #0f0f0f;
}
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.category-card {
  padding: 18px;
  border: 1px solid #ddd;
  border-radius: 16px;
  text-align: center;
}
.preview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.preview-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}
.preview-image {
  height: 140px;
  background: #eef2ff;
}
.preview-info {
  padding: 16px;
}
.community-preview ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.community-preview li {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}
</style>
