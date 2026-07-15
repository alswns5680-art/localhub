import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import TravelView from '../views/TravelView.vue'
import CommunityView from '../views/CommunityView.vue'
import CommunityNew from '../views/CommunityNew.vue'
import CommunityDetail from '../views/CommunityDetail.vue'
import PlaceDetail from '../views/PlaceDetail.vue'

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
  {
    path: '/place/:contentid',
    name: 'PlaceDetail',
    component: PlaceDetail,
    props: true,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
