<template>
    <div class="app-layout">
      <Sidebar />
  
      <main class="main-content-wrapper">
        <header class="top-header">
          <h1>{{ currentTitle }}</h1>
        </header>
  
        <div class="page-view">
          <router-view />
        </div>
      </main>
    </div>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';
  import Sidebar from './Sidebar.vue';
  import { onMounted } from 'vue';
  import request from '../utils/request';
  
  const route = useRoute();
  
  // 获取当前路由配置的标题
  const currentTitle = computed(() => route.meta.title || '日记空间');
  </script>
  
  <style scoped>
  .app-layout {
    display: flex;
    /* 侧边栏宽度 220px */
    padding-left: 220px; 
    min-height: 100vh;
    background-color: #f4f6f9; /* 与 Home.vue 保持一致的背景色 */
  }
  
  .main-content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  
  .top-header {
    height: 80px;
    background: white;
    padding: 0 40px;
    display: flex;
    align-items: center;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    z-index: 10;
    position: sticky;
    top: 0;
  }
  .top-header h1 {
    margin: 0;
    font-size: 24px;
    color: #2c3e50;
    font-weight: 600;
  }
  
  .page-view {
    flex: 1;
    padding: 30px;
    max-width: 1000px;
    width: 100%;
    margin: 0 auto;
  }
  /* 覆盖 Home.vue 中可能存在的布局样式，确保它只控制内部内容 */
  .page-view > :deep(.main-content) {
      margin: 0;
      padding: 0;
  }
  
  </style>