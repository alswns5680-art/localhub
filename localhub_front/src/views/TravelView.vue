<template>
  <main class="page travel-page">
    <!-- 페이지 헤더: 제목 및 필터 -->
    <section class="page-header">
      <div class="header-left">
        <p class="page-label">여행 정보</p>
        <h1>부산 여행 정보</h1>
      </div>
      <div class="header-right">
        <div class="category-control">
          <label for="category-select" class="category-label">카테고리 선택</label>
          <select id="category-select" v-model="selectedCategory" class="control-select">
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.label }}
            </option>
          </select>
        </div>
        <input v-model="searchKeyword" type="text" placeholder="검색..." class="control-input" />
      </div>
    </section>

    <!-- 메인 콘텐츠: 지도 + 목록 -->
    <div class="main-content">
      <!-- 왼쪽 영역: 지도 -->
      <div class="map-section">
        <div id="map" class="map"></div>
      </div>

      <!-- 오른쪽 영역: 목록 -->
      <div class="list-section">
        <div class="list-header">
          <p class="result-count" v-if="selectedCategory">
            검색 결과: {{ filteredPlaces.length }}개
          </p>
          <p class="result-count" v-else style="color: #ff6b48; font-weight: 700;">
            카테고리를 선택해주세요
          </p>
        </div>
        
        <div class="places-list">
          <div 
            v-if="!selectedCategory" 
            class="no-results"
          >
            <div class="empty-state">
              <p style="font-size: 16px; color: #666;">
                좌측 헤더의 <strong>카테고리</strong>를 선택하면<br/>
                부산의 여행 정보를 확인할 수 있습니다.
              </p>
            </div>
          </div>
          
          <div 
            v-if="selectedCategory && filteredPlaces.length === 0" 
            class="no-results"
          >
            <p>검색 결과가 없습니다.</p>
          </div>
          
          <article 
            v-for="item in filteredPlaces" 
            :key="item.contentid" 
            :class="['place-item', { selected: String(item.contentid) === String(selectedPlaceId) }]"
            :data-contentid="item.contentid"
            @click="onPlaceClick(item)"
          >
            <!-- 이미지 -->
            <div class="item-image">
              <img 
                v-if="getFirstValidImage(item)"
                :src="getFirstValidImage(item)" 
                :alt="item.title"
                class="place-photo"
                @error="handleImageError"
              />
              <div v-else class="no-image">
                <span>이미지 없음</span>
              </div>
            </div>

            <!-- 정보 -->
            <div class="item-content">
              <h3 class="item-title">{{ item.title }}</h3>
              <p class="item-category">{{ item.contentType }}</p>
              
              <div v-if="item.addr1" class="item-address">
                <span>📍</span>
                <span>{{ item.addr1 }}</span>
              </div>

              <!-- 좌표와 분류 코드는 프론트에 노출하지 않음 -->
            </div>
          </article>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import L from 'leaflet'
import { useTourData } from '@/composables/useTourData'
import { useRoute } from 'vue-router'

const { allItems, categoryList } = useTourData()
const categories = categoryList

const searchKeyword = ref('')
const route = useRoute()
// 기본값을 '관광지'(contentTypeId 12)로 설정하여 바로 관광지 목록이 보이도록 함
const selectedCategory = ref(route.query.category || '12')
const selectedPlaceId = ref(route.query.place || null)
const places = ref(allItems)
let map = null
const markers = ref({})
let zoomDebounceTimer = null

// 부산 시청 좌표
const BUSAN_CENTER = [35.1795, 129.0756]
const INITIAL_ZOOM = 13
// 사용자가 선택했을 때 적용할 목표 줌 (더 가까이 당김)
const HIGHLIGHT_ZOOM = 15

// 줌 레벨 변경 시 즉시 마커 업데이트되도록 변경
function debounceUpdateMarkers() {
  // 기존 타이머가 있으면 정리
  if (zoomDebounceTimer) {
    clearTimeout(zoomDebounceTimer)
    zoomDebounceTimer = null
  }

  // 즉시 마커 업데이트
  updateMapMarkers(false)
}

const filteredPlaces = computed(() => {
  // 카테고리가 선택되지 않았으면 빈 배열 반환
  if (!selectedCategory.value) {
    return []
  }
  
  return places.value.filter((item) => {
    const categoryMatch = String(item.contentTypeId || item.contenttypeid || '') === String(selectedCategory.value)
    const keyword = searchKeyword.value.trim().toLowerCase()
    const keywordMatch = !keyword || 
      item.title.toLowerCase().includes(keyword) || 
      (item.addr1 && item.addr1.toLowerCase().includes(keyword))
    return categoryMatch && keywordMatch
  })
})

// 유효한 좌표 확인
function hasValidCoordinates(item) {
  if (!item.mapx || !item.mapy) return false
  const lat = parseFloat(item.mapy)
  const lng = parseFloat(item.mapx)
  return lat !== 0 && lng !== 0 && !isNaN(lat) && !isNaN(lng)
}

// 요소를 리스트 컨테이너(있다면) 안에서 중앙으로 스크롤하도록 하는 유틸
function scrollElementToCenter(element) {
  if (!element) return
  const container = element.closest('.places-list')
  if (container) {
    const elementTop = element.offsetTop
    const elementHeight = element.offsetHeight
    const containerHeight = container.clientHeight
    const targetScroll = elementTop - (containerHeight / 2) + (elementHeight / 2)
    container.scrollTo({ top: targetScroll, behavior: 'smooth' })
    return
  }

  // 컨테이너가 없으면 뷰포트로 스크롤하되, 상단 헤더에 가려지지 않도록 보정
  const headerEl = document.querySelector('.page-header')
  const headerHeight = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 0
  const rect = element.getBoundingClientRect()
  const scrollTop = window.pageYOffset + rect.top - headerHeight - 12
  window.scrollTo({ top: scrollTop, behavior: 'smooth' })
}

// 목록 항목 클릭 시 해당 마크 강조 표시
function highlightMarker(item, shouldScroll = true) {
  if (!hasValidCoordinates(item)) return

  const lat = parseFloat(item.mapy)
  const lng = parseFloat(item.mapx)

  if (map) {
    map.invalidateSize()
    // 목표 줌으로 이동
    map.setView([lat, lng], HIGHLIGHT_ZOOM, { animate: true })

    // 이동(pan/zoom)이 끝난 뒤 팝업을 열도록 하여 팝업이 지도 바깥으로 사라지는 상황을 방지
    const openPopupAfterMove = () => {
      if (markers.value[item.contentid]) {
        markers.value[item.contentid].openPopup()
      }
      // 안전을 위해 이벤트 리스너 제거
      map.off('moveend', openPopupAfterMove)
    }

    map.once('moveend', openPopupAfterMove)
    // 타임아웃 안전장치: moveend가 발생하지 않으면 600ms 후 팝업 열기
    setTimeout(openPopupAfterMove, 600)
  }

  const element = document.querySelector(`[data-contentid="${item.contentid}"]`)
  if (element) {
    // 임시 하이라이트 애니메이션
    element.classList.add('highlight')
    setTimeout(() => element.classList.remove('highlight'), 2000)
    // 선택 상태로 유지
    selectedPlaceId.value = String(item.contentid)

    // DOM 변화(선택 스타일 적용) 후에 필요하면 리스트 컨테이너 기준으로 중앙에 오도록 스크롤
    if (shouldScroll) {
      nextTick(() => {
        scrollElementToCenter(element)
      })
    }
  }
}

function onPlaceClick(item) {
  if (!item) return
  selectedPlaceId.value = String(item.contentid)
  // 리스트 클릭에서는 스크롤을 이동시키지 않음
  highlightMarker(item, false)
}

// 첫 번째 유효한 이미지 가져오기
function getFirstValidImage(item) {
  if (item.firstimage && item.firstimage.trim()) return item.firstimage
  if (item.firstimage2 && item.firstimage2.trim()) return item.firstimage2
  return null
}

// 이미지 로드 오류 처리
function handleImageError(e) {
  e.target.style.display = 'none'
  const parentDiv = e.target.parentElement
  if (parentDiv) {
    parentDiv.classList.add('image-failed')
  }
}

// 지도 초기화
function initializeMap() {
  if (map) return
  
  map = L.map('map').setView(BUSAN_CENTER, INITIAL_ZOOM)
  
  // OpenStreetMap 타일 레이어
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map)

  // 줌 레벨 변경 이벤트 리스너 - 1초 후 마크 재렌더링
  map.on('zoomend', debounceUpdateMarkers)

  updateMapMarkers()
}

// 지도 마크 업데이트
function updateMapMarkers(shouldFitBounds = true) {
  if (!map) return

  // 기존 마크 제거
  Object.values(markers.value).forEach(marker => {
    map.removeLayer(marker)
  })
  markers.value = {}

  // 유효한 좌표를 가진 항목들에 마크 추가
  const validItems = filteredPlaces.value.filter(item => hasValidCoordinates(item))
  
  if (validItems.length === 0) return

  const markerGroup = []
  
  validItems.forEach((item) => {
    const lat = parseFloat(item.mapy)
    const lng = parseFloat(item.mapx)
    
    // 마커 생성 - 파란색 아이콘 사용
    const marker = L.marker([lat, lng], {
      icon: L.icon({
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
        shadowAnchor: [12, 41]
      })
    })

    // 팝업: 제목과 주소
    let popupContent = `<div class="map-popup"><strong>${item.title}</strong>`
    if (item.addr1) popupContent += `<br><small>${item.addr1}</small>`
    popupContent += '</div>'
    
    marker.bindPopup(popupContent)
    
    // 마크 클릭 시 목록 항목으로 스크롤 및 맵 중앙에 배치
    marker.on('click', () => {
      if (map) {
        map.invalidateSize()
        map.setView([lat, lng], 14, { animate: true })
        setTimeout(() => marker.openPopup(), 200)
      }
      const element = document.querySelector(`[data-contentid="${item.contentid}"]`)
      if (element) {
        scrollElementToCenter(element)
        element.classList.add('highlight')
        setTimeout(() => element.classList.remove('highlight'), 2000)
      }
    })

    marker.addTo(map)
    markers.value[item.contentid] = marker
    markerGroup.push(marker)
  })

  // shouldFitBounds가 true일 때만 모든 마크가 보이도록 지도 확대/축소 조정
  if (shouldFitBounds && markerGroup.length > 0) {
    const group = new L.featureGroup(markerGroup)
    const bounds = group.getBounds()
    
    // 바운드가 유효한 경우에만 피팅
    if (bounds.isValid()) {
      map.fitBounds(bounds, { 
        padding: [50, 50],
        maxZoom: 16,
        animate: false
      })
    }
  }
}

onMounted(() => {
  // 지도 초기화는 다음 틱에서 실행 (DOM이 완전히 렌더링된 후)
  setTimeout(() => {
    initializeMap()
  }, 0)
})

// 창 리사이즈 시 지도의 사이즈를 재계산하도록 처리
let resizeTimer = null
function handleResize() {
  if (resizeTimer) clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    if (map) {
      map.invalidateSize()
    }
  }, 120)
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  // 초기 리사이즈 트리거로 지도 크기 재조정
  setTimeout(() => handleResize(), 100)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})

// 카테고리 변경 시 업데이트
watch(selectedCategory, () => {
  updateMapMarkers()
})

// 검색 시 업데이트
watch(searchKeyword, () => {
  updateMapMarkers()
})

// 필터된 항목 변경 시 업데이트
watch(filteredPlaces, () => {
  updateMapMarkers()
}, { deep: true })

// 라우트 쿼리의 category 변경 반영
watch(() => route.query.category, (val) => {
  selectedCategory.value = val || ''
})

// 라우트 쿼리의 place 파라미터가 있으면 해당 장소 표시
watch(() => route.query.place, (val) => {
  if (!val) return
  const item = allItems.find((p) => String(p.contentid) === String(val))
  if (!item) return

  // 선택 카테고리 설정(필요시 마커 렌더링을 위한 트리거)
  selectedCategory.value = String(item.contenttypeid || item.contentTypeId || '25')
  // 선택된 장소 ID 설정
  selectedPlaceId.value = String(val)

  // 시도 함수: map과 마커가 준비될 때까지 재시도하여 highlight 실행
  const tryShow = () => {
    if (!map) {
      // map 아직 초기화되지 않음, 잠시 후 재시도
      setTimeout(tryShow, 150)
      return
    }

    // 마커를 갱신하되, 특정 장소를 보여줄 때는 전체 바운드로 fitBounds하지 않음
    // (fitBounds가 이후의 setView를 덮어써서 줌이 적용되지 않는 경우 방지)
    updateMapMarkers(false)

    const start = Date.now()
    const waitForMarker = () => {
      if (markers.value && markers.value[val]) {
        // 마커가 준비되면 highlight를 실행 (라우트에서 온 경우는 스크롤 허용)
        highlightMarker(item, true)
        return
      }
      if (Date.now() - start < 3000) {
        setTimeout(waitForMarker, 150)
      }
    }
    waitForMarker()
  }

  // 약간의 지연 후 시도 (컴포넌트 전환/렌더링 안정화)
  setTimeout(tryShow, 80)
})
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
  padding: 0;
}

/* 헤더 */
.page-header {
  background: white;
  border-bottom: 1px solid #e0e0e0;
  padding: 16px 24px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 24px;
  align-items: center;
  flex-shrink: 0;
}

.header-left h1 {
  margin: 4px 0 0 0;
  font-size: 24px;
  font-weight: 700;
}

.page-label {
  margin: 0;
  color: #ff6b48;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  gap: 12px;
  justify-self: end;
  margin-left: auto;
}

.control-select,
.control-input {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  font-family: 'Noto Sans KR', sans-serif;
}

.control-select {
  min-width: 140px;
  background: white;
  cursor: pointer;
}

.control-input {
  min-width: 180px;
  background: white;
}

.control-input::placeholder {
  color: #999;
}

/* 카테고리 선택 레이블 스타일 */
.category-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-label {
  font-weight: 800;
  color: #ff6b48;
  font-size: 14px;
  background: rgba(255, 107, 72, 0.06);
  padding: 6px 8px;
  border-radius: 6px;
}

/* 메인 콘텐츠 */
.main-content {
  display: flex;
  gap: 0;
  flex: 1;
  overflow: hidden;
}

/* 좌우 영역이 동일한 높이를 가지도록 설정 */
.map-section,
.list-section {
  flex: 1;
  min-height: 0; /* 자식 요소의 overflow가 부모 높이를 넘지 않도록 함 */
}

/* 지도 섹션 */
.map-section {
  position: relative;
  background: #eee;
  border-right: 1px solid #ddd;
  overflow: hidden;
}

.map {
  width: 100%;
  height: 100%;
  background: #f0f0f0;
}

/* 목록 섹션 */
.list-section {
  display: flex;
  flex-direction: column;
  background: white;
  overflow: hidden;
}

.list-header {
  padding: 16px 16px;
  border-bottom: 1px solid #eee;
  flex-shrink: 0;
  background: #fafafa;
}

.result-count {
  margin: 0;
  font-size: 12px;
  color: #666;
  font-weight: 600;
}

/* 장소 목록 */
.places-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.no-results {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  text-align: center;
}

.no-results p {
  margin: 0;
  font-size: 14px;
}

/* 장소 항목 */
.place-item {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 12px;
  padding: 12px;
  margin-bottom: 8px;
  background: white;
  border: 1px solid #eee;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.place-item:hover {
  border-color: #ff6b48;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.place-item.highlight {
  background: #fff9f5;
  border-color: #ff6b48;
  animation: highlightFade 2s ease;
}

.place-item.selected {
  background: #fff6f0;
  border-color: #ff6b48;
  box-shadow: 0 10px 30px rgba(255,107,72,0.10);
  border-width: 2px;
  padding: 14px;
}

@keyframes highlightFade {
  0% { background: #fff9f5 }
  40% { background: #fff1e8 }
  100% { background: #fff9f5 }
}

/* 이미지 */
.item-image {
  width: 100px;
  height: 100px;
  border-radius: 6px;
  overflow: hidden;
  background: #f0f0f0;
  flex-shrink: 0;
}

.place-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.no-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  color: #999;
  font-size: 12px;
  text-align: center;
  padding: 4px;
}

.image-failed .no-image {
  display: flex;
}

/* 콘텐츠 */
.item-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.item-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-category {
  margin: 0;
  font-size: 12px;
  color: #ff6b48;
  font-weight: 600;
}

.item-address {
  display: flex;
  gap: 6px;
  font-size: 12px;
  color: #666;
  align-items: flex-start;
}

.item-address span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.item-location {
  font-size: 11px;
  color: #999;
  line-height: 1.4;
}

.coord-label {
  font-weight: 600;
  color: #666;
}

.item-classification {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 11px;
  flex-wrap: wrap;
}

.label {
  font-weight: 600;
  color: #666;
}

.code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  color: #666;
  font-family: monospace;
}

/* 맵 팝업 스타일 */
:global(.map-popup) {
  font-size: 13px;
  padding: 4px 0;
}

:global(.map-popup strong) {
  display: block;
  margin-bottom: 4px;
}

:global(.map-popup small) {
  color: #666;
}

/* 반응형 */
@media (max-width: 1024px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .map-section {
    height: 40vh;
    border-right: none;
    border-bottom: 1px solid #ddd;
  }
  
  .page-header {
    grid-template-columns: 1fr;
  }
  
  .header-right {
    justify-self: start;
    margin-left: 0;
  }
}

/* 스크롤바 스타일 */
.places-list::-webkit-scrollbar {
  width: 8px;
}

.places-list::-webkit-scrollbar-track {
  background: transparent;
}

.places-list::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.places-list::-webkit-scrollbar-thumb:hover {
  background: #999;
}
</style>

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
  position: relative;
  z-index: 2;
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

.map-container {
  margin-bottom: 28px;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(15,23,42,0.06);
  position: relative;
  z-index: 1;
}

.map {
  width: 100%;
  height: 100%;
}

.place-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  position: relative;
  z-index: 2;
}
.place-card {
  border-radius: 28px;
  overflow: hidden;
  background: var(--surface);
  box-shadow: 0 18px 40px rgba(15,23,42,0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  scroll-margin-top: 100px;
}
.place-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 24px 50px rgba(15,23,42,0.08);
}

.place-image-container {
  position: relative;
  height: 190px;
  background: #eff6ff;
  overflow: hidden;
}

.image-carousel {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  animation: slideIn 0.5s ease-in-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.carousel-indicators {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 10;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
}

.indicator.active {
  background: rgba(255, 255, 255, 1);
}

.indicator:hover {
  background: rgba(255, 255, 255, 0.8);
}

.place-image {
  height: 190px;
  background: #eff6ff;
  display: grid;
  place-items: center;
  color: #94a3b8;
}

.image-placeholder {
  text-align: center;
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

.address {
  margin: 8px 0 !important;
  font-size: 0.95rem;
}

.category-code {
  margin: 8px 0 !important;
  font-size: 0.85rem;
  color: #94a3b8 !important;
}

.location-info {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.location-info p {
  margin: 4px 0 !important;
  font-size: 0.85rem;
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
  .map { height: 400px; }
}
@media (max-width: 680px) {
  .place-grid { grid-template-columns: 1fr; }
  .map { height: 300px; }
}
</style>
