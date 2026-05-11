<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)

const handleLogin = async () => {
  loading.value = true
  errorMsg.value = ''
  
  try {
    const res = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    })
    
    const data = await res.json()
    
    if (!res.ok) {
      throw new Error(data.message || 'Đăng nhập thất bại')
    }
    
    // Lưu JWT vào localStorage
    localStorage.setItem('accessToken', data.accessToken)
    router.push('/')
  } catch (err: any) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="glass-card login-card">
      <div class="logo-container">
        <h2>🔐 Auto FB System</h2>
        <p class="text-muted">Đăng nhập quản trị viên</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div v-if="errorMsg" class="alert alert-danger mb-4">
          {{ errorMsg }}
        </div>

        <div class="form-group">
          <label class="form-label">Tài khoản</label>
          <input 
            type="text" 
            v-model="username" 
            class="form-control" 
            required 
            placeholder="Nhập tên đăng nhập"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Mật khẩu</label>
          <input 
            type="password" 
            v-model="password" 
            class="form-control" 
            required 
            placeholder="••••••••"
          />
        </div>

        <button type="submit" class="btn btn-primary w-100 mt-4" :disabled="loading">
          {{ loading ? 'Đang xác thực...' : 'Đăng nhập' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  width: 100%;
  position: absolute;
  top: 0;
  left: 0;
  background-color: var(--bg-color);
  z-index: 100;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 2.5rem;
}

.logo-container {
  text-align: center;
  margin-bottom: 2rem;
}

.logo-container h2 {
  background: linear-gradient(135deg, #a855f7, #6366f1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 700;
}

.text-muted {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.alert-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.875rem;
}

.mb-4 { margin-bottom: 1rem; }
.mt-4 { margin-top: 1rem; }
.w-100 { width: 100%; }
</style>
