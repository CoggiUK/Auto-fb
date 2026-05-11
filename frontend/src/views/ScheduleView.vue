<script setup lang="ts">
import { ref, onMounted } from 'vue'

const postFrequency = ref('daily')
const postTime = ref('09:00')
const topics = ref('Phong cảnh, Ẩm thực, Văn hóa')
const saving = ref(false)

const fetchSchedule = async () => {
  try {
    const res = await fetch('http://localhost:3000/api/settings', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('accessToken')}` }
    })
    const data = await res.json()
    if (res.ok && data.postTime) {
      postTime.value = data.postTime
      postFrequency.value = data.postFrequency || 'daily'
    }
  } catch (error) {
    console.error('Lỗi khi lấy lịch đăng', error)
  }
}

const saveSchedule = async () => {
  saving.value = true
  try {
    const res = await fetch('http://localhost:3000/api/settings/schedule', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      },
      body: JSON.stringify({ 
        postFrequency: postFrequency.value, 
        postTime: postTime.value 
      })
    })
    if (res.ok) {
      alert('Đã lưu lịch đăng bài thành công!')
    }
  } catch (error) {
    alert('Lỗi khi lưu lịch đăng')
  } finally {
    saving.value = false
  }
}

onMounted(fetchSchedule)
</script>

<template>
  <div class="schedule-manager">
    <div class="glass-card">
      <div class="header">
        <h3>Lập Lịch Đăng Bài (AI Schedule)</h3>
        <p class="text-muted">Cấu hình thời gian và tần suất AI sẽ gọi API Gemini để tạo nội dung.</p>
      </div>

      <div class="form-group mt-4">
        <label class="form-label">Tần suất đăng</label>
        <select v-model="postFrequency" class="form-control">
          <option value="daily">Mỗi ngày</option>
          <option value="weekly">Mỗi tuần</option>
        </select>
      </div>

      <div class="form-group mt-4">
        <label class="form-label">Khung giờ đăng</label>
        <input type="time" v-model="postTime" class="form-control" />
      </div>

      <div class="form-group mt-4">
        <label class="form-label">Chủ đề ưu tiên (Cách nhau bằng dấu phẩy)</label>
        <input type="text" v-model="topics" class="form-control" placeholder="Ví dụ: Phong cảnh, Ẩm thực..." />
      </div>

      <button class="btn btn-primary mt-4" @click="saveSchedule" :disabled="saving">
        {{ saving ? 'Đang lưu...' : 'Lưu Lịch Đăng' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.schedule-manager {
  max-width: 800px;
}

.header h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.text-muted {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.mt-4 { margin-top: 1rem; }
</style>
