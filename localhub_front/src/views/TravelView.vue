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
  padding: 24px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  margin-bottom: 32px;
}
.page-label {
  color: #0036cc;
  font-weight: 700;
}
.travel-controls {
  display: flex;
  gap: 12px;
}
.travel-controls select,
.travel-controls input {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #ddd;
  min-width: 220px;
}
.place-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.place-card {
  border-radius: 18px;
  border: 1px solid #ececec;
  overflow: hidden;
  background: #fff;
}
.place-image {
  height: 170px;
  background: #e8f0ff;
}
.place-body {
  padding: 18px;
}
.place-body h3 {
  margin: 0 0 10px;
  font-size: 1.1rem;
}
.tag {
  margin-top: 12px;
  color: #666;
}
</style>
