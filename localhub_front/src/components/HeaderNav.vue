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
  padding: 18px 32px;
  background: rgba(255,255,255,0.96);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 20;
  box-shadow: 0 10px 30px rgba(15,23,42,0.08);
}
.logo {
  font-weight: 900;
  font-size: 1.4rem;
  color: var(--primary);
}
nav {
  display: flex;
  gap: 14px;
}
nav a {
  display: inline-flex;
  align-items: center;
  padding: 10px 16px;
  border-radius: 999px;
  color: #475569;
  transition: background 0.2s ease, color 0.2s ease;
}
nav a:hover,
nav a.router-link-active {
  background: var(--primary-soft);
  color: var(--primary);
}
</style>
