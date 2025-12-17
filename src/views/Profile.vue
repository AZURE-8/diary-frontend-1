<template>
    <div class="profile-container">
      <div v-if="loading" class="loading-state">正在同步您的成就...</div>
  
      <template v-else>
        <div class="user-info-card">
          <div class="avatar-wrapper">
            <div class="avatar-circle">
              {{ username.slice(0, 1).toUpperCase() }}
            </div>
            <div class="level-badge">Lv.{{ userStats.level }}</div>
          </div>
          <div class="user-text">
            <h2>{{ username }}</h2>
            <p class="join-date">欢迎回来，今日也是记录生活的好天气。</p>
          </div>
        </div>
  
        <div class="stats-section">
          <div class="section-header">
            <h3>成长等级</h3>
            <span class="exp-text">{{ userStats.exp }} XP</span>
          </div>
          <div class="progress-container">
            <div class="progress-bar" :style="{ width: expPercentage + '%' }"></div>
          </div>
          <p class="hint">继续记录，解锁更多勋章</p>
        </div>
  
        <div class="achievement-section">
          <h3>成就勋章墙</h3>
          <div v-if="achievements.length === 0" class="empty-achievements">
            <p>尚未解锁任何成就。去写篇日记或者回答一个树洞问题吧！</p>
          </div>
          <div class="achievement-grid">
            <div 
              v-for="ach in achievements" 
              :key="ach.achievementId" 
              class="achievement-item"
            >
              <div class="ach-icon">🏆</div>
              <div class="ach-info">
                <h4 class="ach-title">{{ ach.title }}</h4>
                <p class="ach-desc">{{ ach.description }}</p>
                <span class="ach-date">已解锁</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, computed } from 'vue';
  import { getMyInfo, getUserAchievements } from '../api/user';
  
  const username = ref(localStorage.getItem('username') || '用户');
  const userStats = ref({ exp: 0, level: 1, id: null });
  const achievements = ref([]);
  const loading = ref(true);
  
  // 经验进度条计算：匹配后端每 100 经验一级的逻辑
  const expPercentage = computed(() => {
    const currentExp = userStats.value.exp || 0;
    const percent = currentExp % 100;
    return Math.min(Math.max(percent, 5), 100); 
  });
  
  const fetchData = async () => {
    loading.value = true;
    try {
      const res = await getMyInfo();
      console.log("Profile Data:", res);
  
      if (res) {
        // 兼容处理：支持直接返回 UserProfileDTO 结构
        // 假设结构为 { user: { id... }, exp: 10, level: 1 }
        userStats.value = {
          id: res.user?.id || res.id,
          exp: res.exp !== undefined ? res.exp : 0,
          level: res.level !== undefined ? res.level : 1
        };
  
        if (userStats.value.id) {
          // 调用 AchievementController 接口
          const achs = await getUserAchievements(userStats.value.id);
          achievements.value = achs || [];
        }
      }
    } catch (error) {
      console.error("加载详情失败:", error);
    } finally {
      loading.value = false;
    }
  };
  
  onMounted(fetchData);
  </script>
  
  <style scoped>
  .profile-container { max-width: 800px; margin: 0 auto; padding: 20px; }
  .user-info-card {
    background: white; padding: 30px; border-radius: 20px;
    display: flex; align-items: center; gap: 25px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px;
  }
  .avatar-wrapper { position: relative; }
  .avatar-circle {
    width: 80px; height: 80px; background: #5aa; color: white;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 32px; font-weight: bold;
  }
  .level-badge {
    position: absolute; bottom: -5px; right: -5px;
    background: #ff9800; color: white; padding: 2px 8px;
    border-radius: 10px; font-size: 12px; font-weight: bold; border: 2px solid white;
  }
  .stats-section {
    background: white; padding: 25px; border-radius: 20px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px;
  }
  .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
  .progress-container { height: 12px; background: #f0f0f0; border-radius: 6px; overflow: hidden; }
  .progress-bar { height: 100%; background: linear-gradient(90deg, #5aa, #88d8d8); transition: width 0.5s ease; }
  .achievement-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 15px; }
  .achievement-item {
    background: white; padding: 20px; border-radius: 15px;
    display: flex; align-items: center; gap: 15px;
    border: 1px solid #f0f0f0;
  }
  .ach-icon { font-size: 30px; }
  .ach-title { margin: 0; font-size: 16px; color: #333; }
  .ach-desc { margin: 5px 0; font-size: 13px; color: #777; }
  .loading-state, .empty-achievements { text-align: center; padding: 50px; color: #999; }
  </style>