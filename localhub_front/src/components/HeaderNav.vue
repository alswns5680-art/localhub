<template>
  <header class="site-header">
    <div class="logo">LocalHub</div>
    <nav>
      <router-link to="/">홈</router-link>
      <router-link to="/travel">여행 정보</router-link>
      <router-link to="/community">커뮤니티</router-link>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #efefef;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
}
.logo {
  font-weight: 800;
  font-size: 1.3rem;
  color: #0036cc;
}
nav {
  display: flex;
  gap: 20px;
}
router-link {
  color: #333;
  text-decoration: none;
}
router-link:hover {
  color: #0047ff;
}
</style>
