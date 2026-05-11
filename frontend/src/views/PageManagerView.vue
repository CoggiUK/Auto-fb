<script setup lang="ts">
import { ref, onMounted } from 'vue'

const selectedPage = ref('')
const pages = ref<any[]>([])
const loading = ref(false)

declare const FB: any

// Fetch pages từ backend
const fetchPagesFromDB = async () => {
  try {
    const res = await fetch('http://localhost:3000/api/facebook/pages', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    })
    if (res.ok) {
      pages.value = await res.json()
    }
  } catch (error) {
    console.error('Failed to load pages', error)
  }
}

const fetchCurrentSettings = async () => {
  try {
    const res = await fetch('http://localhost:3000/api/settings', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    })
    const data = await res.json()
    if (res.ok && data.pageId) {
      selectedPage.value = data.pageId
    }
  } catch (error) {
    console.error('Failed to load settings', error)
  }
}

onMounted(() => {
  fetchPagesFromDB()
  fetchCurrentSettings()

  if ((window as any).FB) {
    (window as any).FB.init({
      appId      : import.meta.env.VITE_FB_APP_ID || '',
      cookie     : true,
      xfbml      : true,
      version    : 'v19.0'
    })
  } else {
    // Nếu SDK load chậm
    ;(window as any).fbAsyncInit = function() {
      (window as any).FB.init({
        appId      : import.meta.env.VITE_FB_APP_ID || '',
        cookie     : true,
        xfbml      : true,
        version    : 'v19.0'
      })
    }
  }
})

const handleFacebookConnect = () => {
  if (typeof FB === 'undefined') {
    alert('Facebook SDK chưa được tải xong, vui lòng thử lại sau.')
    return
  }

  FB.login((response: any) => {
    if (response.authResponse) {
      const accessToken = response.authResponse.accessToken
      sendTokenToBackend(accessToken)
    } else {
      console.log('User cancelled login or did not fully authorize.')
    }
  }, { scope: 'pages_show_list,pages_read_engagement,pages_manage_posts,pages_messaging' })
}

const sendTokenToBackend = async (fbToken: string) => {
  loading.value = true
  try {
    const res = await fetch('http://localhost:3000/api/facebook/connect', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      },
      body: JSON.stringify({ accessToken: fbToken })
    })

    const data = await res.json()
    if (res.ok) {
      alert('Đã đồng bộ Fanpage thành công!')
      pages.value = data.pages
    } else {
      alert(`Lỗi đồng bộ: ${data.message}`)
    }
  } catch (err) {
    console.error(err)
    alert('Lỗi kết nối tới server.')
  } finally {
    loading.value = false
  }
}

const saving = ref(false)

const savePageConfig = async () => {
  if (!selectedPage.value) return alert('Vui lòng chọn 1 trang!')
  saving.value = true
  try {
    const res = await fetch('http://localhost:3000/api/settings/page', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      },
      body: JSON.stringify({ pageId: selectedPage.value })
    })
    const data = await res.json()
    if (res.ok) {
      alert('Đã lưu cấu hình trang đích thành công!')
    } else {
      alert(`Lỗi: ${data.message}`)
    }
  } catch (error) {
    alert('Lỗi kết nối tới máy chủ')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page-manager">
    <div class="glass-card mb-4">
      <div class="header">
        <h3>1. Đồng bộ Facebook (OAuth)</h3>
        <p class="text-muted">Đăng nhập tài khoản cá nhân của bạn để trích xuất tự động danh sách Fanpage và Token.</p>
      </div>

      <button class="btn fb-btn mt-4" @click="handleFacebookConnect" :disabled="loading">
        <span class="icon">f</span> 
        {{ loading ? 'Đang đồng bộ...' : 'Kết nối với Facebook' }}
      </button>
    </div>

    <div class="glass-card">
      <div class="header">
        <h3>2. Chọn Fanpage Đích</h3>
        <p class="text-muted">Lựa chọn trang bạn muốn AI tự động thao tác đăng bài.</p>
      </div>

      <div class="form-group mt-4">
        <label class="form-label">Danh sách Fanpage của bạn</label>
        <select v-model="selectedPage" class="form-control">
          <option value="" disabled>-- Vui lòng chọn Fanpage --</option>
          <option v-for="page in pages" :key="page.id" :value="page.id">
            {{ page.name }}
          </option>
        </select>
        <p v-if="pages.length === 0" class="text-muted mt-2">
          <em>*Bạn chưa đồng bộ trang nào. Hãy bấm Kết nối Facebook ở trên.</em>
        </p>
      </div>

      <div class="alert alert-info mt-4">
        <strong>Lưu ý:</strong> API cần quyền `pages_manage_posts` và `pages_messaging` để hoạt động. Token được bảo mật tuyệt đối.
      </div>

      <button class="btn btn-primary mt-4" @click="savePageConfig" :disabled="!selectedPage || saving">
        {{ saving ? 'Đang lưu...' : 'Lưu Cấu Hình Trang' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.page-manager {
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

.mb-4 { margin-bottom: 1.5rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-4 { margin-top: 1rem; }

.fb-btn {
  background: #1877F2;
  color: white;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.fb-btn:hover {
  background: #166fe5;
}

.fb-btn .icon {
  font-weight: bold;
  font-size: 1.2rem;
  font-family: serif;
}

.alert {
  padding: 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  line-height: 1.4;
}

.alert-info {
  background: rgba(56, 189, 248, 0.1);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.2);
}
</style>
