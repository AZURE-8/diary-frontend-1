<template>
    <div class="auth-container">
      <div class="auth-card">
        <div class="header">
          <h2>欢迎回来</h2>
          <p>登录您的日记空间</p>
        </div>
        <form @submit.prevent="handleLogin">
          <div class="form-item">
            <label>用户名</label>
            <input type="text" v-model="form.username" placeholder="请输入用户名" required />
          </div>
          <div class="form-item">
            <label>密码</label>
            <input type="password" v-model="form.password" placeholder="请输入密码" required />
          </div>
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? '登录中...' : '登 录' }}
          </button>
        </form>
        <div class="footer">
          还没有账号？ <router-link to="/register">去注册</router-link>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive } from 'vue';
  import { useRouter } from 'vue-router';
  import { login } from '../api/auth';
  
  const router = useRouter();
  const loading = ref(false);
  const form = reactive({
    username: '',
    password: ''
  });
  
  const handleLogin = async () => {
    loading.value = true;
    try {
      const data = await login(form);
      // 后端 AuthController 返回 LoginResponse { token: "..." }
      // 我们的 request.js 拦截器已经解包了 res.data，所以这里 data 就是 { token: "..." }
      if (data.token) {
        localStorage.setItem('token', data.token); // 存储 Token
        localStorage.setItem('username', form.username); // 存个用户名备用
        router.push('/app/home'); // 确保跳转到新布局下的正确路径
      }
    } catch (error) {
      console.error(error);
    } finally {
      loading.value = false;
    }
  };
  </script>
  
  <style scoped>
  /* 复用样式可以在 style.css 中定义，这里为了单文件完整性写在 scoped 里 */
  .auth-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); /* 清新渐变色 */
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
  
  .header h2 {
    margin-bottom: 10px;
    color: #2c3e50;
    font-weight: 600;
  }
  .header p {
    color: #9aaabf;
    margin-bottom: 30px;
    font-size: 14px;
  }
  
  .form-item {
    margin-bottom: 20px;
    text-align: left;
  }
  
  .form-item label {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    color: #555;
    font-weight: 500;
  }
  
  .form-item input {
    width: 100%;
    padding: 12px;
    border: 1px solid #eee;
    border-radius: 8px;
    background-color: #f9f9f9;
    transition: all 0.3s;
    box-sizing: border-box; /* 关键：防止 padding 撑大宽度 */
  }
  
  .form-item input:focus {
    border-color: #a8edea;
    background-color: white;
    box-shadow: 0 0 0 3px rgba(168, 237, 234, 0.3);
  }
  
  .btn-primary {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 8px;
    background-color: #2c3e50;
    color: white;
    font-size: 16px;
    cursor: pointer;
    transition: background 0.3s;
    margin-top: 10px;
  }
  
  .btn-primary:hover {
    background-color: #3e5266;
  }
  .btn-primary:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
  
  .footer {
    margin-top: 20px;
    font-size: 14px;
    color: #666;
  }
  .footer a {
    color: #2c3e50;
    text-decoration: none;
    font-weight: 600;
  }
  </style>
