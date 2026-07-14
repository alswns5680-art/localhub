<template>
  <main class="page travel-page">
    <section class="page-header">
      <div>
        <p class="page-label">여행 정보</p>
        <h1>부산 여행 정보를 탐색하세요</h1>
      </div>
      <div class="travel-controls">
        <select v-model="selectedCategory">
          <option value="all">전체</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">
            {{ category.label }}
          </option>
        </select>
        <input v-model="searchKeyword" type="text" placeholder="검색어를 입력하세요" />
      </div>
    </section>

    <section class="place-grid">
      <article class="place-card" v-for="item in filteredPlaces" :key="item.contentid">
        <div class="place-image">이미지</div>
        <div class="place-body">
          <h3>{{ item.title }}</h3>
          <p>{{ item.addr1 || '주소 정보 없음' }}</p>
          <p class="tag">{{ item.contentType }}</p>
        </div>
      </article>
    </section>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'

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

const searchKeyword = ref('')
const selectedCategory = ref('all')

const places = ref([
  {
    contentid: '2610457',
    title: '부산의 가을은 영화로 들썩인다',
    addr1: '부산 해운대구',
    contentType: '여행코스',
    contenttypeid: '25',
  },
  {
    contentid: '2605959',
    title: '열정, 젊음, 시원함이 있는 밤바다 여행',
    addr1: '부산 광안리',
    contentType: '여행코스',
    contenttypeid: '25',
  },
  {
    contentid: '2037531',
    title: '지하철 타고 돌아보는 부산 시간여행',
    addr1: '부산 부산진구',
    contentType: '여행코스',
    contenttypeid: '25',
  },
])

const filteredPlaces = computed(() => {
  return places.value.filter((item) => {
    const categoryMatch = selectedCategory.value === 'all' || item.contenttypeid === selectedCategory.value
    const keyword = searchKeyword.value.trim().toLowerCase()
    const keywordMatch = !keyword || item.title.toLowerCase().includes(keyword) || (item.addr1 && item.addr1.toLowerCase().includes(keyword))
    return categoryMatch && keywordMatch
  })
})
</script>

<style scoped>
.page {
  padding: 28px 32px;
}
.page-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 22px;
  align-items: center;
  margin-bottom: 28px;
  padding: 26px 28px;
  background: var(--surface);
  border-radius: 28px;
  box-shadow: 0 18px 40px rgba(15,23,42,0.06);
}
.page-label {
  color: var(--primary);
  font-weight: 700;
  margin-bottom: 8px;
}
.travel-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.travel-controls select,
.travel-controls input {
  min-width: 220px;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--surface-strong);
  color: var(--text);
}
.place-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}
.place-card {
  border-radius: 28px;
  overflow: hidden;
  background: var(--surface);
  box-shadow: 0 18px 40px rgba(15,23,42,0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.place-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 24px 50px rgba(15,23,42,0.08);
}
.place-image {
  height: 190px;
  background: #eff6ff;
  display: grid;
  place-items: center;
  color: #94a3b8;
}
.place-body {
  padding: 22px;
}
.place-body h3 {
  margin: 0 0 10px;
  font-size: 1.1rem;
}
.place-body p {
  margin: 0;
  color: var(--muted);
  line-height: 1.7;
}
.tag {
  display: inline-flex;
  margin-top: 18px;
  padding: 8px 14px;
  border-radius: 999px;
  background: #e8f0ff;
  color: var(--primary);
  font-size: 0.88rem;
}
@media (max-width: 1024px) {
  .place-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .page-header { grid-template-columns: 1fr; }
}
@media (max-width: 680px) {
  .place-grid { grid-template-columns: 1fr; }
}
</style>
