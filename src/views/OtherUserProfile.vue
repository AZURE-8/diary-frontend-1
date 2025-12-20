<template>
    <div class="profile-container">
      <button class="back-btn" @click="$router.back()">← 返回</button>
  
      <div v-if="loadingProfile" class="loading-state">正在加载用户信息...</div>
      <div v-else-if="!userInfo" class="error-state">
        <h3>用户不存在</h3>
        <p>该用户可能已被注销或 ID 错误。</p>
      </div>
  
      <template v-else>
        <div class="user-header">
          <div class="avatar-large">
            <img v-if="userInfo.user.avatarUrl" :src="getImageUrl(userInfo.user.avatarUrl)" />
            <span v-else>{{ userInfo.user.username.charAt(0).toUpperCase() }}</span>
            <div class="level-badge">Lv.{{ userInfo.level }}</div>
          </div>
          <div class="user-info">
            <h1>{{ userInfo.user.username }}</h1>
            <p class="bio">{{ userInfo.user.bio || '这个人很懒，什么都没写。' }}</p>
          </div>
        </div>
  
        <hr class="divider" />
  
        <div class="list-header">
          <h3>Ta 的公开日记</h3>
          <div class="search-box">
            <input 
              v-model="keyword" 
              @keyup.enter="handleSearch" 
              placeholder="在 Ta 的日记里搜索..." 
            />
            <button @click="handleSearch">🔍</button>
          </div>
        </div>
  
        <div v-if="loadingDiaries" class="loading-state">加载日记中...</div>
        
        <div v-else class="diary-list">
          <div v-if="diaries.length === 0" class="empty-state">
            {{ keyword ? '没有找到相关日记' : 'Ta 还没有发布公开日记' }}
          </div>
          
          <div 
            v-for="diary in diaries" 
            :key="diary.id" 
            class="diary-card"
            @click="$router.push({ name: 'DiaryDetail', params: { id: diary.id } })"
          >
            <div class="diary-main">
              <h4 class="diary-title">{{ diary.title }}</h4>
              <p class="diary-preview">{{ diary.content.slice(0, 80) }}...</p>
              <div class="diary-meta">
                <span>{{ formatDate(diary.createdAt) }}</span>
                <span>❤️ {{ diary.likeCount }}</span>
              </div>
            </div>
            <div v-if="diary.imageUrl" class="diary-thumb">
              <img :src="getImageUrl(diary.imageUrl)" />
            </div>
          </div>
  
          <div class="pagination" v-if="totalPages > 1">
            <button :disabled="currentPage === 0" @click="changePage(-1)">上一页</button>
            <span>{{ currentPage + 1 }} / {{ totalPages }}</span>
            <button :disabled="currentPage >= totalPages - 1" @click="changePage(1)">下一页</button>
          </div>
        </div>
      </template>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { getUserPublicProfile } from '../api/user';
  import { getUserPublicDiariesPage } from '../api/diary';
  
  const route = useRoute();
  const userId = route.params.userId;
  
  const userInfo = ref(null);
  const diaries = ref([]);
  const loadingProfile = ref(true);
  const loadingDiaries = ref(false);
  
  const keyword = ref('');
  const currentPage = ref(0);
  const totalPages = ref(0);
  
  const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const filename = path.split(/[/\\]/).pop();
    return `/uploads/${filename}`;
  };
  
  const formatDate = (iso) => new Date(iso).toLocaleDateString();
  
  // 加载用户资料
  const fetchProfile = async () => {
    try {
      const res = await getUserPublicProfile(userId);
      userInfo.value = res; // request.js 拦截器返回 ApiResponse.data
    } catch (e) {
      console.error(e);
    } finally {
      loadingProfile.value = false;
    }
  };
  
  // 加载日记列表
  const fetchDiaries = async (page = 0) => {
    loadingDiaries.value = true;
    try {
      const res = await getUserPublicDiariesPage(userId, page, 10, keyword.value);
      diaries.value = res.content;
      totalPages.value = res.totalPages;
      currentPage.value = res.number;
    } catch (e) {
      console.error(e);
    } finally {
      loadingDiaries.value = false;
    }
  };
  
  const handleSearch = () => {
    currentPage.value = 0;
    fetchDiaries(0);
  };
  
  const changePage = (delta) => {
    fetchDiaries(currentPage.value + delta);
  };
  
  // 监听路由参数变化（例如从一个用户点到另一个用户）
  watch(() => route.params.userId, (newId) => {
    if (newId) window.location.reload(); 
  });
  
  onMounted(() => {
    fetchProfile();
    fetchDiaries();
  });
  </script>
  
  <style scoped>
  .profile-container { max-width: 800px; margin: 0 auto; padding: 20px; }
  .back-btn { background: none; border: none; color: #666; cursor: pointer; margin-bottom: 10px; font-size: 16px; }
  
  .user-header { display: flex; align-items: center; gap: 20px; padding: 30px; background: white; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
  .avatar-large { position: relative; width: 80px; height: 80px; border-radius: 50%; background: #5aa; color: white; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; flex-shrink: 0; }
  .avatar-large img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
  .level-badge { position: absolute; bottom: -5px; right: -5px; background: #faad14; color: white; font-size: 10px; padding: 2px 6px; border-radius: 10px; border: 2px solid white; font-weight: bold; }
  
  .user-info h1 { margin: 0 0 8px 0; font-size: 24px; color: #333; }
  .bio { color: #888; margin: 0; font-size: 14px; line-height: 1.5; }
  
  .divider { border: 0; border-top: 1px solid #eee; margin: 30px 0; }
  
  .list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
  .search-box { display: flex; gap: 5px; }
  .search-box input { padding: 8px 15px; border: 1px solid #ddd; border-radius: 20px; outline: none; transition: 0.2s; width: 200px; }
  .search-box input:focus { border-color: #5aa; }
  .search-box button { background: #f0f2f5; border: none; padding: 8px 15px; border-radius: 20px; cursor: pointer; }
  
  .diary-list { display: flex; flex-direction: column; gap: 15px; }
  .diary-card { background: white; padding: 20px; border-radius: 12px; cursor: pointer; transition: 0.2s; display: flex; justify-content: space-between; gap: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); border: 1px solid #f9f9f9; }
  .diary-card:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.08); border-color: #eee; }
  .diary-main { flex: 1; }
  .diary-title { margin: 0 0 8px 0; font-size: 18px; color: #333; }
  .diary-preview { color: #666; font-size: 14px; margin-bottom: 10px; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .diary-meta { font-size: 12px; color: #999; display: flex; gap: 15px; }
  .diary-thumb { width: 80px; height: 80px; border-radius: 8px; overflow: hidden; flex-shrink: 0; }
  .diary-thumb img { width: 100%; height: 100%; object-fit: cover; }
  
  .pagination { display: flex; justify-content: center; align-items: center; gap: 15px; margin-top: 30px; }
  .pagination button { padding: 6px 16px; background: #eee; border: none; border-radius: 6px; cursor: pointer; }
  .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
  .loading-state, .error-state, .empty-state { text-align: center; color: #999; padding: 40px; }
  </style>