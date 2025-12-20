<template>
  <div class="home-view">
    <div class="action-bar">
      <h2>我的日记</h2>
      <button class="add-btn" @click="openCreateModal">
        <span>+</span> 写日记
      </button>
    </div>

    <div v-if="loading && diaries.length === 0" class="loading-status">正在翻开日记本...</div>
    
    <div v-else-if="diaries.length === 0" class="empty-state">
      <p>记录下的不仅仅是文字，更是时光 📝</p>
      <button @click="openCreateModal" class="btn-link">现在就开始写第一篇</button>
    </div>

    <div v-else>
      <div class="diary-grid">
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

      <div class="pagination-footer">
        <button 
          v-if="hasMore" 
          @click="fetchDiaries(false)" 
          :disabled="loading" 
          class="load-more-btn"
        >
          {{ loading ? '加载中...' : '查看更多回忆' }}
        </button>
        <p v-else class="no-more-hint">—— 已经翻到最后一页了 ——</p>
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
// 注意：需确保已经在 api/diary.js 中添加了 getMyDiariesPage
import { getMyDiariesPage, createDiary, createDiaryWithImage, deleteDiary, updateDiary } from '../api/diary';
import DiaryEditor from '../components/DiaryEditor.vue';

const router = useRouter();
const diaries = ref([]);
const loading = ref(false);
const showModal = ref(false);
const currentDiary = ref(null);

// ✅ 分页相关状态
const currentPage = ref(0);
const hasMore = ref(true);
const pageSize = 6; // 建议每页6条，方便测试

const visibilityText = {
  PRIVATE: '私密',
  PUBLIC: '公开',
  SEMI_PRIVATE: '半私密'
};

/**
 * 获取数据
 * @param {Boolean} isRefresh 是否重置列表（用于初始化、保存、删除后）
 */
const fetchDiaries = async (isRefresh = false) => {
  if (loading.value) return;
  
  if (isRefresh) {
    currentPage.value = 0;
    diaries.value = [];
    hasMore.value = true;
  }

  if (!hasMore.value) return;

  loading.value = true;
  try {
    // 调用后端的 /api/diaries/mine/page 接口
    const res = await getMyDiariesPage(currentPage.value, pageSize);
    
    if (res && res.content) {
      // ✅ 将新数据追加到列表末尾
      diaries.value = [...diaries.value, ...res.content];
      
      // 判断是否还有下一页
      if (res.last || res.content.length < pageSize) {
        hasMore.value = false;
      } else {
        currentPage.value++;
      }
    }
  } catch (error) {
    console.error("加载日记分页失败:", error);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  currentDiary.value = null;
  showModal.value = true;
};

const openEditModal = (diary) => {
  currentDiary.value = diary;
  showModal.value = true;
};

const handleSave = async (payload) => {
  try {
    if (currentDiary.value) {
      await updateDiary(currentDiary.value.id, payload);
    } else {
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
    // ✅ 保存成功后，重置并从第一页开始加载
    await fetchDiaries(true);
  } catch (error) {
    console.error("保存失败:", error);
  }
};

const handleDelete = async (id) => {
  if (confirm('确定要删除这篇回忆吗？')) {
    try {
      await deleteDiary(id);
      // ✅ 删除成功后，重置并从第一页开始加载
      await fetchDiaries(true);
    } catch (error) {
      console.error("删除失败:", error);
    }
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

onMounted(() => fetchDiaries(true));
</script>

<style scoped>
/* 保持原有样式，新增加载更多按钮样式 */
.home-view { max-width: 1000px; margin: 0 auto; padding-bottom: 40px; }
.action-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.add-btn { background: #2c3e50; color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 500; }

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

/* ✅ 新增分页样式 */
.pagination-footer { text-align: center; margin-top: 40px; }
.load-more-btn { background: #5aa; color: white; border: none; padding: 12px 40px; border-radius: 30px; cursor: pointer; font-size: 14px; transition: 0.3s; }
.load-more-btn:hover { background: #4a9999; transform: scale(1.05); }
.load-more-btn:disabled { background: #ccc; cursor: not-allowed; }
.no-more-hint { color: #999; font-size: 14px; }
.loading-status, .empty-state { text-align: center; padding: 100px 0; color: #999; }
.btn-link { background: none; border: none; color: #5aa; cursor: pointer; text-decoration: underline; margin-top: 10px; }
</style>