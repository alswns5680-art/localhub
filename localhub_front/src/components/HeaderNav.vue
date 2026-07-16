<template>
  <header class="site-header">
    <div class="logo">
      <a href="/" class="logo-link">
        <img src="/onna.png" alt="온나 로고" class="logo-image" />
        <div class="logo-texts">
          <div class="site-name">온나</div>
          <div class="site-slogan">진짜 나를 ON 하는 시간, 부산으로 온나.</div>
        </div>
      </a>
    </div>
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
  display: flex;
  align-items: center;
}
.logo-link {
  display: flex;
  gap: 12px;
  align-items: center;
  text-decoration: none;
}
.logo-image {
  width: 120px;
  height: auto;
  display: block;
}
.logo-texts {
  display: flex;
  flex-direction: column;
}
.site-name {
  font-weight: 900;
  font-size: 1.2rem;
  color: var(--primary);
}
.site-slogan {
  font-size: 0.75rem;
  color: var(--muted);
  line-height: 1;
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

@media (max-width: 640px) {
  .site-header {
    gap: 10px;
    padding: 12px 18px;
  }
  .logo-image {
    width: 82px;
  }
  .logo-texts {
    display: none;
  }
  nav {
    flex: 1;
    justify-content: flex-end;
    gap: 2px;
  }
  nav a {
    padding: 8px 7px;
    font-size: 0.78rem;
    white-space: nowrap;
  }
}
</style>
