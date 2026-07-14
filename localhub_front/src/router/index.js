import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import TravelView from '../views/TravelView.vue'
import CommunityView from '../views/CommunityView.vue'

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
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
