<template>
    <div class="home-view">
      <div class="action-bar">
        <h2>我的日记</h2>
        <button class="add-btn" @click="openCreateModal">
          <span>+</span> 写日记
        </button>
      </div>
  
      <div v-if="loading" class="loading-status">正在翻开日记本...</div>
      
      <div v-else-if="diaries.length === 0" class="empty-state">
        <p>记录下的不仅仅是文字，更是时光 📝</p>
        <button @click="openCreateModal" class="btn-link">现在就开始写第一篇</button>
      </div>
  
      <div v-else class="diary-grid">
        <div 
          v-for="diary in diaries" 
          :key="diary.id" 
          class="diary-card"
          @click="goToDetail(diary.id)"
        >
          <div 
            v-if="diary.imageUrl" 
            class="card-image" 
            :style="{ backgroundImage: `url(${getImageUrl(diary.imageUrl)})` }"
          ></div>
          
          <div class="card-body">
            <div class="card-meta">
              <span class="date">{{ formatDate(diary.createdAt) }}</span>
              <span class="badge" :class="diary.visibility">{{ visibilityText[diary.visibility] }}</span>
            </div>
            <h3 class="card-title">{{ diary.title }}</h3>
            <p class="card-excerpt">{{ diary.content }}</p>
            
            <div class="card-tags">
              <span v-for="tag in diary.tags" :key="tag.id" class="tag">#{{ tag.name }}</span>
            </div>
          </div>
  
          <div class="card-footer">
            <button @click.stop="openEditModal(diary)">编辑</button>
            <button class="delete-btn" @click.stop="handleDelete(diary.id)">删除</button>
          </div>
        </div>
      </div>
  
      <DiaryEditor 
        :visible="showModal" 
        :editData="currentDiary" 
        @close="showModal = false" 
        @submit="handleSave"
      />
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';
  import { getMyDiaries, createDiary, createDiaryWithImage, deleteDiary, updateDiary } from '../api/diary';
  import DiaryEditor from '../components/DiaryEditor.vue';
  
  const router = useRouter();
  const diaries = ref([]);
  const loading = ref(true);
  const showModal = ref(false); // 控制弹窗的核心变量
  const currentDiary = ref(null); // 存储当前正在编辑的日记
  
  const visibilityText = {
    PRIVATE: '私密',
    PUBLIC: '公开',
    SEMI_PRIVATE: '半私密'
  };
  
  // 获取数据
  const fetchDiaries = async () => {
    loading.value = true;
    try {
      const data = await getMyDiaries();
      diaries.value = data || [];
    } catch (error) {
      console.error("Fetch failed:", error);
    } finally {
      loading.value = false;
    }
  };
  
  // 打开新增
  const openCreateModal = () => {
    currentDiary.value = null;
    showModal.value = true;
  };
  
  // 打开编辑
  const openEditModal = (diary) => {
    currentDiary.value = diary;
    showModal.value = true;
  };
  
  // 保存逻辑
  const handleSave = async (payload) => {
    try {
      if (currentDiary.value) {
        // 编辑
        await updateDiary(currentDiary.value.id, payload);
      } else {
        // 新增
        if (payload.imageFile) {
          const formData = new FormData();
          formData.append('title', payload.title);
          formData.append('content', payload.content);
          formData.append('visibility', payload.visibility);
          formData.append('tags', payload.tags.join(','));
          formData.append('image', payload.imageFile);
          await createDiaryWithImage(formData);
        } else {
          await createDiary(payload);
        }
      }
      showModal.value = false;
      await fetchDiaries();
    } catch (error) {
      console.error("Save failed:", error);
    }
  };
  
  const handleDelete = async (id) => {
    if (confirm('确定要删除这篇回忆吗？')) {
      await deleteDiary(id);
      await fetchDiaries();
    }
  };
  
  const goToDetail = (id) => {
    router.push({ name: 'DiaryDetail', params: { id } });
  };
  
  const getImageUrl = (path) => {
    if (!path) return '';
    const filename = path.split(/[/\\]/).pop();
    return `/uploads/${filename}`;
  };
  
  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString().slice(0, 5);
  };
  
  onMounted(fetchDiaries);
  </script>
  
  <style scoped>
  .home-view { max-width: 1000px; margin: 0 auto; }
  .action-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
  .add-btn { background: #2c3e50; color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 500; }
  .add-btn:hover { background: #3e5266; transform: translateY(-1px); }
  
  .diary-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 25px; }
  .diary-card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03); cursor: pointer; transition: all 0.3s; }
  .diary-card:hover { transform: translateY(-5px); box-shadow: 0 12px 24px rgba(0,0,0,0.08); }
  
  .card-image { height: 160px; background-size: cover; background-position: center; }
  .card-body { padding: 20px; }
  .card-meta { display: flex; justify-content: space-between; font-size: 12px; color: #999; margin-bottom: 10px; }
  .badge { padding: 2px 8px; border-radius: 4px; font-size: 11px; }
  .badge.PRIVATE { background: #f0f0f0; color: #666; }
  .badge.PUBLIC { background: #e6f7ff; color: #1890ff; }
  .badge.SEMI_PRIVATE { background: #fff7e6; color: #fa8c16; }
  
  .card-title { margin: 0 0 10px 0; font-size: 18px; color: #333; }
  .card-excerpt { color: #666; font-size: 14px; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .card-tags { margin-top: 15px; display: flex; flex-wrap: wrap; gap: 8px; }
  .tag { font-size: 12px; color: #5aa; background: rgba(90, 170, 170, 0.1); padding: 2px 8px; border-radius: 10px; }
  
  .card-footer { padding: 15px 20px; border-top: 1px solid #f9f9f9; display: flex; justify-content: flex-end; gap: 15px; }
  .card-footer button { border: none; background: none; cursor: pointer; font-size: 13px; color: #666; }
  .card-footer .delete-btn { color: #ff4d4f; }
  .empty-state { text-align: center; padding: 100px 0; color: #999; }
  .btn-link { background: none; border: none; color: #5aa; cursor: pointer; text-decoration: underline; margin-top: 10px; }
  </style>