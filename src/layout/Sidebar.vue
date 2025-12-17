<template>
    <aside class="sidebar">
      <div class="site-logo">
        <span class="icon">📝</span>
        <span class="text">日记空间</span>
      </div>
  
      <nav class="nav-menu">
        <router-link 
          v-for="item in navItems" 
          :key="item.path" 
          :to="item.path" 
          active-class="active"
          class="nav-item"
        >
          <span class="icon">{{ item.icon }}</span>
          <span class="text">{{ item.name }}</span>
        </router-link>
      </nav>
  
      <div class="user-info">
        <div class="avatar-placeholder">
          {{ username.slice(0, 1).toUpperCase() }}
        </div>
        <span class="username">{{ username }}</span>
        <button class="logout-btn" @click="logout">退出</button>
      </div>
    </aside>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  import { useRouter } from 'vue-router';
  
  const router = useRouter();
  const username = computed(() => localStorage.getItem('username') || '用户');
  
  const navItems = [
    { path: '/app/home', name: '我的日记', icon: '🏠' },
    { path: '/app/discovery', name: '发现广场', icon: '✨' },
    { path: '/app/treehole', name: '树洞', icon: '🌳' },
    { path: '/app/profile', name: '个人中心', icon: '👤' },
    { path: '/app/inbox', name: '消息中心', icon: '📩' },
  ];
  
  const logout = () => {
    localStorage.clear();
    router.push('/login');
  };
  </script>
  
  <style scoped>
  .sidebar {
    width: 220px;
    height: 100vh;
    background-color: #2c3e50; /* 深蓝色/暗色系，营造稳定感 */
    color: white;
    padding: 30px 20px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    position: fixed;
    left: 0;
    top: 0;
  }
  
  .site-logo {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 40px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .site-logo .icon { font-size: 30px; }
  
  .nav-menu {
    flex-grow: 1;
  }
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 15px;
    margin-bottom: 8px;
    text-decoration: none;
    color: rgba(255, 255, 255, 0.7);
    border-radius: 8px;
    transition: all 0.3s;
    font-weight: 500;
  }
  
  .nav-item:hover {
    background-color: rgba(255, 255, 255, 0.1);
    color: white;
  }
  
  .nav-item.active {
    background-color: #5aa; /* 清新的主色调 */
    color: white;
    box-shadow: 0 4px 10px rgba(90, 170, 170, 0.3);
  }
  
  .nav-item .icon { font-size: 18px; }
  
  
  .user-info {
    margin-top: auto;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .avatar-placeholder {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background-color: #5aa;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 20px;
    margin-bottom: 10px;
  }
  .username {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 15px;
    color: white;
  }
  .logout-btn {
    background: none;
    border: 1px solid rgba(255, 255, 255, 0.5);
    color: rgba(255, 255, 255, 0.8);
    padding: 6px 15px;
    border-radius: 20px;
    cursor: pointer;
    transition: background-color 0.3s;
  }
  .logout-btn:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
  </style>