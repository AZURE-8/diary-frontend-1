<template>
    <div class="modal-overlay" v-if="visible">
      <div class="modal-content">
        <div class="modal-header">
          <h3>发起日记交换请求 🤝</h3>
          <button class="close-btn" @click="close">×</button>
        </div>
        
        <div class="modal-body">
          <p>请选择一篇您愿意用来交换的**半私密日记**：</p>
          
          <select v-model="selectedDiaryId" class="diary-select">
            <option value="" disabled>请选择您的日记...</option>
            <option 
              v-for="diary in mySemiPrivateDiaries" 
              :key="diary.id" 
              :value="diary.id"
            >
              {{ diary.title }} ({{ formatDate(diary.createdAt) }})
            </option>
          </select>
          
          <p v-if="mySemiPrivateDiaries.length === 0" class="warning">
            您没有可用于交换的半私密日记。请先创建一篇并将可见性设置为“半私密” (SEMI_PRIVATE)。
          </p>
  
        </div>
  
        <div class="modal-footer">
          <button class="btn-cancel" @click="close">取消</button>
          <button class="btn-submit" @click="handleRequestExchange" :disabled="!selectedDiaryId || loading">
            {{ loading ? '发送中...' : '发送请求' }}
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, watch } from 'vue';
  import { getMyDiaries } from '../api/diary';
  import { requestExchange } from '../api/exchange';
  
  const props = defineProps({
    visible: Boolean,
    targetUserId: [Number, String] // 目标用户的 ID
  });
  
  const emit = defineEmits(['close', 'exchange-sent']);
  
  const loading = ref(false);
  const mySemiPrivateDiaries = ref([]);
  const selectedDiaryId = ref('');
  
  watch(() => props.visible, (newVal) => {
    if (newVal) {
      fetchMyDiaries();
      selectedDiaryId.value = '';
    }
  });
  
  const fetchMyDiaries = async () => {
    try {
      const allDiaries = await getMyDiaries();
      // 筛选出 SEMI_PRIVATE 的日记供交换
      mySemiPrivateDiaries.value = allDiaries.filter(d => d.visibility === 'SEMI_PRIVATE');
    } catch (e) {
      console.error("加载我的日记失败:", e);
    }
  };
  
  const handleRequestExchange = async () => {
    if (!selectedDiaryId.value || !props.targetUserId) return;
    
    loading.value = true;
    try {
      // 调用 POST /api/diaries/exchange 接口
      await requestExchange(props.targetUserId, selectedDiaryId.value); 
      emit('exchange-sent');
    } catch (e) {
      // 错误处理已在 request.js 中，这里只需弹出提示
      // alert(e.message || "发起交换请求失败。");
    } finally {
      loading.value = false;
    }
  };
  
  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString();
  };
  
  const close = () => {
    emit('close');
  };
  </script>
  
  <style scoped>
  /* 样式复用自 DiaryEditor.vue，确保文件存在：src/components/ExchangeModal.vue */
  .modal-overlay {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.4);
    display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px);
  }
  .modal-content {
    background: white; width: 90%; max-width: 500px; border-radius: 16px; box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1); overflow: hidden;
  }
  .modal-header { padding: 20px 24px; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }
  .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }
  .modal-body { padding: 24px; }
  .diary-select { width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ddd; margin: 10px 0 15px 0; }
  .warning { color: #ff4d4f; font-size: 14px; padding: 10px; border: 1px dashed #ffccc7; background: #fff0f6; border-radius: 6px; }
  .modal-footer { padding: 15px 24px; background: #f9f9f9; text-align: right; }
  .btn-cancel { padding: 8px 20px; border: none; background: none; cursor: pointer; color: #666; }
  .btn-submit { padding: 8px 24px; border: none; background: #2c3e50; color: white; border-radius: 20px; cursor: pointer; margin-left: 10px; }
  .btn-submit:hover:not(:disabled) { background: #3e5266; }
  .btn-submit:disabled { background: #ccc; cursor: not-allowed; }
  </style>