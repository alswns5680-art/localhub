import busanTourist from '@/data/부산_관광지.json'
import busanCulture from '@/data/부산_문화시설.json'
import busanFestival from '@/data/부산_축제공연행사.json'
import busanAccommodation from '@/data/부산_숙박.json'
import busanShopping from '@/data/부산_쇼핑.json'
import busanLeports from '@/data/부산_레포츠.json'
import busanCourses from '@/data/부산_여행코스.json'

const categoryFiles = [
  { data: busanTourist, label: '관광지' },
  { data: busanCulture, label: '문화시설' },
  { data: busanFestival, label: '축제/공연' },
  { data: busanAccommodation, label: '숙박' },
  { data: busanShopping, label: '쇼핑' },
  { data: busanLeports, label: '레포츠' },
  { data: busanCourses, label: '여행코스' },
]

function normalizeItems(data, label) {
  return (data.items || []).map((item) => ({
    ...item,
    contentType: data.contentType || label,
    contentTypeId: item.contenttypeid || String(data.contentTypeId || ''),
    categoryLabel: label,
  }))
}

const allItems = categoryFiles.flatMap(({ data, label }) => normalizeItems(data, label))
const courseItems = normalizeItems(busanCourses, '여행코스')
const categoryList = categoryFiles.map((entry) => ({
  id: String(entry.data.contentTypeId || entry.label),
  label: entry.label,
}))

export function useTourData() {
  return {
    allItems,
    courseItems,
    categoryList,
    courseRecommendations: courseItems.slice(0, 6),
  }
}
