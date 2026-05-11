<script setup lang="ts">
import { ref, onMounted } from 'vue'

const stats = ref([
  { label: 'Tổng bài trên Page', value: '0', icon: '📝', color: 'text-indigo-400' },
  { label: 'Lượt Thích Page', value: '0', icon: '❤️', color: 'text-pink-400' },
  { label: 'Lượt Follow Page', value: '0', icon: '👥', color: 'text-green-400' },
  { label: 'Tỷ lệ phản hồi AI', value: '98%', icon: '🤖', color: 'text-blue-400' }
])

const recentPosts = ref<any[]>([])

const fetchDashboardData = async () => {
  try {
    // 1. Lấy thông số chung (Followers, Likes)
    const resStats = await fetch('http://localhost:3000/api/dashboard/stats', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('accessToken')}` }
    })
    const dataStats = await resStats.json()
    if (resStats.ok) {
      stats.value[0].value = dataStats.total_posts.toString()
      stats.value[1].value = dataStats.fan_count.toString()
      stats.value[2].value = dataStats.followers_count.toString()
    }

    // 2. Lấy lịch sử bài đăng AI từ Database
    const resHistory = await fetch('http://localhost:3000/api/posts/ai-history', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('accessToken')}` }
    })
    const dataHistory = await resHistory.json()
    if (resHistory.ok) {
      recentPosts.value = dataHistory.map((post: any, index: number) => ({
        stt: index + 1,
        topic: post.topic,
        content: post.content,
        imageUrl: post.imageUrl,
        link: `https://facebook.com/${post.fbPostId}`,
        time: new Date(post.createdAt).toLocaleString('vi-VN')
      }))
    }
  } catch (error) {
    console.error('Lỗi khi fetch dữ liệu dashboard', error)
  }
}

onMounted(() => {
  fetchDashboardData()
})

const isGenerating = ref(false)

const generateNewPost = async () => {
  isGenerating.value = true
  try {
    const res = await fetch('http://localhost:3000/api/posts/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    })
    const data = await res.json()
    if (res.ok) {
      alert(data.message)
      // Tải lại dữ liệu mới nhất từ database ngay lập tức
      await fetchDashboardData()
    } else {
      alert(`Lỗi: ${data.message}`)
    }
  } catch (error) {
    alert('Lỗi kết nối tới máy chủ')
  } finally {
    isGenerating.value = false
  }
}
</script>

<template>
  <div class="dashboard">
    <!-- Stats Grid -->
    <div class="stats-grid">
      <div v-for="(stat, index) in stats" :key="index" class="glass-card stat-card">
        <div class="stat-icon" :class="stat.color">{{ stat.icon }}</div>
        <div class="stat-info">
          <h4>{{ stat.value }}</h4>
          <p>{{ stat.label }}</p>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="glass-card table-section">
      <div class="section-header">
        <h3>Lịch sử bài đăng Fanpage</h3>
        <div class="actions">
          <button class="btn btn-outline mr-2" @click="fetchDashboardData" :disabled="isGenerating">
            🔄 Làm mới
          </button>
          <button class="btn btn-primary" @click="generateNewPost" :disabled="isGenerating">
            {{ isGenerating ? 'Đang tạo bằng AI...' : 'Tạo bài mới' }}
          </button>
        </div>
      </div>
      
      <div class="table-container">
        <table class="modern-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Chủ đề</th>
              <th>Nội dung</th>
              <th>Ảnh AI</th>
              <th>Thời gian</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="post in recentPosts" :key="post.stt">
              <td>{{ post.stt }}</td>
              <td class="font-medium">{{ post.topic }}</td>
              <td class="content-cell" :title="post.content">{{ post.content.substring(0, 50) }}...</td>
              <td>
                <img :src="post.imageUrl" class="post-thumb" alt="AI Image" />
              </td>
              <td>{{ post.time }}</td>
              <td>
                <a :href="post.link" target="_blank" class="action-link">Xem trên FB</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
}

.stat-icon {
  font-size: 2.5rem;
  background: rgba(255, 255, 255, 0.05);
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.stat-info h4 {
  font-size: 1.75rem;
  margin-bottom: 0.25rem;
  background: linear-gradient(to right, #fff, #cbd5e1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-info p {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin: 0;
}

.table-section {
  padding: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h3 {
  margin: 0;
  font-size: 1.25rem;
}

.font-medium {
  font-weight: 500;
}

.action-link {
  font-size: 0.875rem;
  font-weight: 500;
}
.mr-2 { margin-right: 0.5rem; }

.btn-outline {
  background: transparent;
  border: 1px solid var(--primary);
  color: var(--primary);
}

.btn-outline:hover {
  background: rgba(56, 189, 248, 0.1);
}

.actions {
  display: flex;
  align-items: center;
}
.post-thumb {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.content-cell {
  max-width: 250px;
  color: var(--text-muted);
}
</style>
