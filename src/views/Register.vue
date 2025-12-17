<template>
    <div class="auth-container">
      <div class="auth-card">
        <div class="header">
          <h2>创建账号</h2>
          <p>开启您的日记之旅</p>
        </div>
        <form @submit.prevent="handleRegister">
          <div class="form-item">
            <label>用户名</label>
            <input type="text" v-model="form.username" placeholder="请输入用户名" required />
          </div>
          <div class="form-item">
            <label>邮箱</label>
            <input type="email" v-model="form.email" placeholder="请输入邮箱" />
          </div>
          <div class="form-item">
            <label>密码</label>
            <input type="password" v-model="form.password" placeholder="请输入密码" required />
          </div>
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? '注册中...' : '立即注册' }}
          </button>
        </form>
        <div class="footer">
          已有账号？ <router-link to="/login">去登录</router-link>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { reactive, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { register } from '../api/auth';
  
  const router = useRouter();
  const loading = ref(false);
  const form = reactive({
    username: '',
    password: '',
    email: ''
  });
  
  const handleRegister = async () => {
    loading.value = true;
    try {
      await register(form);
      alert('注册成功，请登录');
      router.push('/login');
    } catch (error) {
      // 错误处理已在 request.js 中通过 alert 弹出
    } finally {
      loading.value = false;
    }
  };
  </script>
  
  <style scoped>
  /* 这里的样式与 Login.vue 完全一致，为了代码简洁我不再重复，
     实际开发中可以提取 Common CSS 或 Layout 组件 */
  .auth-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  }
  .auth-card {
    width: 100%;
    max-width: 400px;
    padding: 40px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.05);
    text-align: center;
  }
  /* ...其他样式同 Login.vue ... */
  .form-item { margin-bottom: 20px; text-align: left; }
  .form-item label { display: block; margin-bottom: 8px; font-size: 14px; color: #555; font-weight: 500; }
  .form-item input { width: 100%; padding: 12px; border: 1px solid #eee; border-radius: 8px; background-color: #f9f9f9; transition: all 0.3s; box-sizing: border-box; }
  .form-item input:focus { border-color: #a8edea; background-color: white; box-shadow: 0 0 0 3px rgba(168, 237, 234, 0.3); }
  .btn-primary { width: 100%; padding: 12px; border: none; border-radius: 8px; background-color: #2c3e50; color: white; font-size: 16px; cursor: pointer; transition: background 0.3s; margin-top: 10px; }
  .btn-primary:hover { background-color: #3e5266; }
  .footer { margin-top: 20px; font-size: 14px; color: #666; }
  .footer a { color: #2c3e50; text-decoration: none; font-weight: 600; }
  </style>