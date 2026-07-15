import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import TravelView from '../views/TravelView.vue'
import CommunityView from '../views/CommunityView.vue'
import CommunityNew from '../views/CommunityNew.vue'
import CommunityDetail from '../views/CommunityDetail.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
  },
  {
    path: '/travel',
    name: 'Travel',
    component: TravelView,
  },
  {
    path: '/community',
    name: 'Community',
    component: CommunityView,
  },
  {
    path: '/community/new',
    name: 'CommunityNew',
    component: CommunityNew,
  },
  {
    path: '/community/:id',
    name: 'CommunityDetail',
    component: CommunityDetail,
    props: true,
  },
  // PlaceDetail route removed per request
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
