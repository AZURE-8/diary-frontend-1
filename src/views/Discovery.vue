<template>
  <div class="discovery-container">
    <div class="search-header">
      <div class="search-input-wrapper">
        <input v-model="keyword" @keyup.enter="handleSearch" placeholder="探索他人的故事..." />
        <button v-if="keyword" @click="clearSearch" class="clear-btn">✕</button>
        <button @click="handleSearch" class="search-btn">搜索</button>
      </div>
    </div>

    <div v-if="loading" class="status-msg">正在翻阅星空中的日记...</div>
    <div v-else-if="diaries.length === 0" class="status-msg">
      {{ keyword ? '没有找到相关的日记，换个词试试？' : '广场上暂时还没有公开的日记。' }}
    </div>

    <div v-else class="diary-grid">
      <div 
        v-for="diary in diaries" 
        :key="diary.id" 
        class="diary-card"
        @click="handleCardClick(diary)"
      >
        <div v-if="diary.imageUrl" class="card-image" :style="{ backgroundImage: `url(${getImageUrl(diary.imageUrl)})` }"></div>
        <div class="card-body">
          <div class="card-meta">
            <span class="author">👤 {{ diary.author?.username || '神秘作者' }}</span>
            <span class="badge" :class="diary.visibility">
              {{ diary.visibility === 'PUBLIC' ? '🌍 公开' : '🤝 半私密' }}
            </span>
          </div>
          <h3 class="card-title">{{ diary.title }}</h3>
          <p class="card-excerpt">
            {{ (diary.visibility === 'PUBLIC' || isMyDiary(diary)) ? diary.content : '🔒 内容已锁定，点击发起交换申请' }}
          </p>
          <div class="card-info">
            <span class="likes">❤️ {{ diary.likeCount || 0 }}</span>
            <span class="date">{{ formatDate(diary.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="pagination" v-if="totalPages > 1">
      <button :disabled="currentPage === 0" @click="changePage(-1)">上一页</button>
      <span class="page-num">{{ currentPage + 1 }} / {{ totalPages }}</span>
      <button :disabled="currentPage >= totalPages - 1" @click="changePage(1)">下一页</button>
    </div>

    <ExchangeModal 
      :visible="showExchangeModal" 
      :targetUserId="targetAuthorId"
      @close="showExchangeModal = false"
      @exchange-sent="handleExchangeSent"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getDiscoveryDiaries } from '../api/diary';
import ExchangeModal from '../components/ExchangeModal.vue';

const router = useRouter();
const diaries = ref([]);
const loading = ref(false);
const keyword = ref('');
const currentPage = ref(0);
const totalPages = ref(0);

const showExchangeModal = ref(false);
const targetAuthorId = ref(null);

// 核心逻辑：基于用户名识别是否为自己的日记
const isMyDiary = (diary) => {
  const currentUsername = localStorage.getItem('username');
  return currentUsername && diary.author?.username === currentUsername;
};

const handleCardClick = (diary) => {
  if (!diary || !diary.id) return;

  // 如果是半私密且不是自己的日记，才弹出交换框
  if (diary.visibility === 'SEMI_PRIVATE' && !isMyDiary(diary)) {
    targetAuthorId.value = diary.author?.id;
    showExchangeModal.value = true;
  } else {
    // 自己的半私密日记或公开日记，直接跳转详情页
    router.push({ name: 'DiaryDetail', params: { id: diary.id } });
  }
};

const loadData = async (isNewSearch = false) => {
  if (isNewSearch) currentPage.value = 0;
  loading.value = true;
  try {
    const res = await getDiscoveryDiaries(keyword.value || '', currentPage.value);
    diaries.value = res.content || [];
    totalPages.value = res.totalPages || 0;
  } catch (err) {
    console.error("加载广场日记失败", err);
  } finally {
    loading.value = false;
  }
};

const handleExchangeSent = () => {
  showExchangeModal.value = false;
  alert('交换请求已发送！');
};

const handleSearch = () => loadData(true);
const clearSearch = () => { keyword.value = ''; loadData(true); };
const changePage = (delta) => { currentPage.value += delta; loadData(); };
const getImageUrl = (path) => path ? `/uploads/${path.split(/[/\\]/).pop()}` : '';
const formatDate = (date) => new Date(date).toLocaleDateString();

onMounted(loadData);
</script>

<style scoped>
/* 样式部分保持不变 */
.discovery-container { max-width: 1000px; margin: 0 auto; padding-bottom: 50px; }
.search-header { margin-bottom: 40px; }
.search-input-wrapper { display: flex; align-items: center; gap: 10px; background: white; padding: 8px 15px; border-radius: 50px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #eee; }
.search-input-wrapper input { flex: 1; border: none; outline: none; font-size: 16px; }
.search-btn { background: #2c3e50; color: white; border: none; padding: 10px 30px; border-radius: 50px; cursor: pointer; }
.diary-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 25px; }
.diary-card { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 5px 15px rgba(0,0,0,0.03); cursor: pointer; transition: 0.3s; }
.card-image { height: 180px; background-size: cover; background-position: center; }
.card-body { padding: 25px; }
.card-meta { display: flex; justify-content: space-between; margin-bottom: 15px; }
.badge { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.badge.PUBLIC { background: #e8f5e9; color: #2e7d32; }
.badge.SEMI_PRIVATE { background: #fff3e0; color: #ef6c00; }
.card-title { margin: 0 0 12px 0; font-size: 20px; color: #2c3e50; }
.card-excerpt { font-size: 14px; color: #777; line-height: 1.6; height: 45px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.card-info { margin-top: 15px; font-size: 13px; color: #999; display: flex; justify-content: space-between; }
.status-msg { text-align: center; color: #aaa; padding: 100px 0; font-size: 16px; }
</style>