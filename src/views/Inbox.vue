<template>
    <div class="inbox-container">
      <div class="tabs">
        <button :class="{ active: activeTab === 'received' }" @click="activeTab = 'received'">收到的申请</button>
        <button :class="{ active: activeTab === 'sent' }" @click="activeTab = 'sent'">发出的申请</button>
      </div>
  
      <div v-if="loading" class="status-msg">正在检索信箱...</div>
      
      <div v-else-if="filteredHistory.length === 0" class="status-msg">
        这里空空如也，去广场发现新故事吧 ✨
      </div>
  
      <div v-else class="exchange-list">
        <div v-for="item in filteredHistory" :key="item.id" class="exchange-card">
          <div class="card-header">
            <span class="type-tag">
              {{ activeTab === 'received' ? '来自：' + (item.requesterName || '未知用户') : '发送给：' + (item.targetName || '未知用户') }}
            </span>
            <span class="status-badge" :class="item.status">{{ statusMap[item.status] }}</span>
          </div>
          
          <div class="card-body">
            <div class="diary-info">
              <p><strong>对方日记：</strong>《{{ item.requesterDiaryTitle || '无标题' }}》</p>
              <p v-if="item.targetDiaryTitle">
                <strong>我的回礼：</strong>《{{ item.targetDiaryTitle }}》
              </p>
              <p v-else-if="activeTab === 'received' && item.status === 'PENDING'" class="hint">
                请选择一篇您的日记作为交换回礼
              </p>
            </div>
            <div class="card-footer">
              <span class="date">{{ formatDate(item.createdAt) }}</span>
              <button v-if="item.status === 'ACCEPTED'" class="btn-view" @click="goToDiary(item)">立即查看</button>
            </div>
          </div>
  
          <div v-if="activeTab === 'received' && item.status === 'PENDING'" class="card-actions">
            <button class="btn-reject" @click="handleReject(item.id)">拒绝</button>
            <button class="btn-accept" @click="openAcceptModal(item)">接受并交换</button>
          </div>
        </div>
      </div>
  
      <div class="modal-overlay" v-if="showAcceptModal">
        <div class="modal-content">
          <h3>确认交换 🤝</h3>
          <p>选择一篇您的半私密日记作为交换：</p>
          <select v-model="selectedDiaryId" class="diary-select">
            <option value="" disabled>请选择日记...</option>
            <option v-for="d in mySemiPrivateDiaries" :key="d.id" :value="d.id">
              {{ d.title }}
            </option>
          </select>
          <div class="modal-footer">
            <button @click="showAcceptModal = false">取消</button>
            <button class="btn-confirm" :disabled="!selectedDiaryId" @click="confirmAccept">确认并交换</button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, computed } from 'vue';
  import { useRouter } from 'vue-router';
  import { getExchangeHistory, acceptExchange, rejectExchange } from '../api/exchange';
  import { getMyDiaries } from '../api/diary';
  
  const router = useRouter();
  const loading = ref(false);
  const activeTab = ref('received');
  const history = ref([]);
  const currentUsername = localStorage.getItem('username');
  
  const showAcceptModal = ref(false);
  const selectedDiaryId = ref('');
  const currentExchange = ref(null);
  const mySemiPrivateDiaries = ref([]);
  
  const statusMap = { PENDING: '待处理', ACCEPTED: '已交换', REJECTED: '已拒绝' };
  
  const fetchHistory = async () => {
    loading.value = true;
    try {
      // 调用接口
      history.value = await getExchangeHistory();
    } catch (e) {
      console.error("加载消息失败:", e);
    } finally {
      loading.value = false;
    }
  };
  
  // 基于用户名进行过滤分流
  const filteredHistory = computed(() => {
    if (!currentUsername) return [];
    return history.value.filter(item => {
      if (activeTab.value === 'received') {
        return item.targetName === currentUsername;
      } else {
        return item.requesterName === currentUsername;
      }
    });
  });
  
  const handleReject = async (id) => {
    if (!confirm('确定拒绝吗？')) return;
    await rejectExchange(id);
    fetchHistory();
  };
  
  const openAcceptModal = async (item) => {
    currentExchange.value = item;
    const all = await getMyDiaries();
    mySemiPrivateDiaries.value = all.filter(d => d.visibility === 'SEMI_PRIVATE');
    showAcceptModal.value = true;
  };
  
  const confirmAccept = async () => {
    await acceptExchange(currentExchange.value.id, selectedDiaryId.value);
    showAcceptModal.value = false;
    alert('交换成功！');
    fetchHistory();
  };
  
  const goToDiary = (item) => {
    // 根据身份跳转到对应日记
    const targetId = (item.requesterName === currentUsername) 
      ? item.targetDiaryId 
      : item.requesterDiaryId;
    router.push({ name: 'DiaryDetail', params: { id: targetId } });
  };
  
  const formatDate = (d) => d ? new Date(d).toLocaleString() : '';
  onMounted(fetchHistory);
  </script>
  
  <style scoped>
  /* 样式部分保持一致 */
  .inbox-container { max-width: 800px; margin: 0 auto; padding: 20px; }
  .tabs { display: flex; gap: 20px; margin-bottom: 25px; border-bottom: 2px solid #eee; }
  .tabs button { padding: 10px 20px; border: none; background: none; cursor: pointer; color: #999; }
  .tabs button.active { color: #5aa; border-bottom: 2px solid #5aa; font-weight: bold; }
  .exchange-card { background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); text-align: left; }
  .card-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
  .status-badge { font-size: 12px; padding: 3px 10px; border-radius: 20px; }
  .status-badge.PENDING { background: #fff7e6; color: #fa8c16; }
  .status-badge.ACCEPTED { background: #f6ffed; color: #52c41a; }
  .diary-info { background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 15px; }
  .diary-info p { margin: 5px 0; font-size: 14px; color: #444; }
  .hint { color: #5aa; font-size: 12px; font-style: italic; }
  .card-footer { display: flex; justify-content: space-between; align-items: center; }
  .date { font-size: 12px; color: #999; }
  .btn-view { background: #5aa; color: white; border: none; padding: 6px 15px; border-radius: 20px; cursor: pointer; }
  .card-actions { margin-top: 15px; display: flex; gap: 10px; justify-content: flex-end; }
  .btn-accept { background: #2c3e50; color: white; border: none; padding: 8px 20px; border-radius: 20px; cursor: pointer; }
  .btn-reject { color: #ff4d4f; border: 1px solid #ff4d4f; background: none; padding: 7px 20px; border-radius: 20px; cursor: pointer; }
  .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal-content { background: white; padding: 30px; border-radius: 16px; width: 400px; }
  .diary-select { width: 100%; padding: 10px; margin: 15px 0; border: 1px solid #ddd; border-radius: 8px; }
  </style>