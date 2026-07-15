<template>
  <main class="page place-detail">
    <section class="header">
      <router-link to="/" class="back">← 홈으로</router-link>
      <h1>{{ place?.title || '장소 상세' }}</h1>
      <p class="type">{{ place?.contentType || '' }}</p>
    </section>

    <section class="content">
      <div class="image">
        <img v-if="imageSrc" :src="imageSrc" :alt="place.title" />
        <div v-else class="no-image">이미지 없음</div>
      </div>

      <div class="meta">
        <p v-if="place?.addr1">📍 {{ place.addr1 }}</p>
        <div class="description">
          <h3>설명</h3>
          <p v-if="description">{{ description }}</p>
          <p v-else>설명 정보를 불러오는 중이거나 제공되지 않습니다.</p>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTourData } from '@/composables/useTourData'

const route = useRoute()
const router = useRouter()
const { allItems } = useTourData()

const contentid = route.params.contentid
const place = allItems.find((p) => String(p.contentid) === String(contentid)) || null
const imageSrc = place ? (place.firstimage || place.firstimage2 || null) : null

const description = ref('')

async function fetchWikiSummary(title) {
  if (!title) return
  try {
    const api = `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    const res = await fetch(api)
    if (res.ok) {
      const data = await res.json()
      if (data && data.extract) {
        description.value = data.extract
        return
      }
    }
  } catch (e) {
    // ignore
  }
  description.value = `${title}에 대한 간단한 소개입니다. 이 장소는 부산에서 인기 있는 관광지 중 하나로, 이동 및 관람에 유용한 정보를 제공합니다.`
}

onMounted(() => {
  if (!place) {
    // 없는 경우 홈으로 이동
    router.replace('/')
    return
  }
  fetchWikiSummary(place.title)
})
</script>

<style scoped>
.page { padding: 28px; }
.header { margin-bottom: 20px; }
.back { color: var(--primary); text-decoration: none; }
.content { display: flex; gap: 24px; }
.image img { width: 420px; height: 280px; object-fit: cover; border-radius: 12px; }
.no-image { width: 420px; height: 280px; display: grid; place-items: center; background: #f0f0f0; border-radius: 12px; color: #999; }
.description { margin-top: 12px; }
</style>
