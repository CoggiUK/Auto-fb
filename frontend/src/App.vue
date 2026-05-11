<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const router = useRouter()

const isLoginPage = computed(() => route.path === '/login')

const handleLogout = () => {
  localStorage.removeItem('accessToken')
  router.push('/login')
}
</script>

<template>
  <div class="layout" v-if="!isLoginPage">
    <aside class="sidebar glass-card">
      <div class="logo-container">
        <h2>✨ ViVa AI Master</h2>
        <p class="subtitle">Social Intelligence Hub</p>
      </div>
      <nav class="nav-menu">
        <router-link to="/" class="nav-item" :class="{ active: route.path === '/' }">
          <span class="icon">📊</span> Dashboard
        </router-link>
        <router-link to="/pages" class="nav-item" :class="{ active: route.path === '/pages' }">
          <span class="icon">🔗</span> Kết nối Fanpage
        </router-link>
        <router-link to="/schedule" class="nav-item" :class="{ active: route.path === '/schedule' }">
          <span class="icon">📅</span> Lịch trình AI
        </router-link>
      </nav>
      
      <div class="sidebar-footer">
        <p class="copyright">© 2026 ViVa VN</p>
        <p class="version">Version 2.0 Premium</p>
        <button class="btn btn-logout mt-4" @click="handleLogout">
          🚪 Đăng xuất
        </button>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <h3>
          <span v-if="route.path === '/'">Thống kê & Phân tích AI</span>
          <span v-if="route.path === '/pages'">Cấu hình Kết nối Fanpage</span>
          <span v-if="route.path === '/schedule'">Lập lịch Tự động hóa</span>
        </h3>
      </header>
      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
  </div>

  <div v-else>
    <router-view />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.sidebar {
  width: var(--sidebar-width);
  margin: 1rem;
  display: flex;
  flex-direction: column;
  position: fixed;
  height: calc(100vh - 2rem);
  padding: 1.5rem;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
}

.logo-container {
  margin-bottom: 2.5rem;
  text-align: left;
}

.logo-container h2 {
  font-size: 1.4rem;
  background: linear-gradient(135deg, #38bdf8, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 800;
  margin-bottom: 0.2rem;
}

.subtitle {
  font-size: 0.75rem;
  color: var(--text-muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-grow: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  color: var(--text-muted);
  transition: all 0.3s ease;
  font-weight: 500;
  text-decoration: none;
}

.nav-item:hover, .nav-item.active {
  background: rgba(56, 189, 248, 0.1);
  color: var(--primary);
  transform: translateX(5px);
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.copyright {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 0.2rem;
}

.version {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.btn-logout {
  width: 100%;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #ef4444;
  padding: 0.6rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-logout:hover {
  background: #ef4444;
  color: white;
}

.main-content {
  flex: 1;
  margin-left: calc(var(--sidebar-width) + 2rem);
  padding: 1rem 2rem 1rem 1rem;
  display: flex;
  flex-direction: column;
}

.topbar {
  padding: 1rem 0 2rem 0;
}

.topbar h3 {
  font-size: 1.5rem;
  font-weight: 600;
}

.content-wrapper {
  flex-grow: 1;
}
</style>
