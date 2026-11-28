<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1>注册账号</h1>
      <p class="subtitle">注册成功后跳转登录页</p>

      <form @submit.prevent="onSubmit">
        <label>
          <span>用户名</span>
          <input v-model="username" type="text" placeholder="请输入用户名" autocomplete="username" />
        </label>
        <label>
          <span>密码</span>
          <input v-model="password" type="password" placeholder="至少 6 位" autocomplete="new-password" />
        </label>
        <label>
          <span>确认密码</span>
          <input v-model="confirmPassword" type="password" placeholder="再次输入密码" autocomplete="new-password" />
        </label>

        <p v-if="error" class="error">{{ error }}</p>

        <button type="submit" class="primary-btn">注 册</button>
      </form>

      <p class="switch">
        已有账号？
        <router-link to="/login">返回登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authStore } from '@/utils/storage'

const router = useRouter()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')

function onSubmit() {
  const res = authStore.register(username.value.trim(), password.value, confirmPassword.value)
  if (!res.ok) {
    error.value = res.message
    return
  }
  router.push({ name: 'Login', query: { username: username.value } })
}
</script>

<style scoped>
.auth-page {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%);
}

.auth-card {
  width: 360px;
  padding: 36px 32px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}

.auth-card h1 {
  font-size: 22px;
  text-align: center;
  margin-bottom: 8px;
}

.subtitle {
  text-align: center;
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 24px;
}

label {
  display: block;
  margin-bottom: 16px;
}

label span {
  display: block;
  font-size: 13px;
  color: #374151;
  margin-bottom: 6px;
}

input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

input:focus {
  border-color: #2563eb;
}

.error {
  color: #dc2626;
  font-size: 13px;
  margin-bottom: 12px;
}

.primary-btn {
  width: 100%;
  padding: 11px;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 15px;
}

.primary-btn:hover {
  background: #1d4ed8;
}

.switch {
  margin-top: 16px;
  text-align: center;
  font-size: 13px;
  color: #6b7280;
}

.switch a {
  color: #2563eb;
  text-decoration: none;
}
</style>
