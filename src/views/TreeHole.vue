<template>
    <div class="treehole-container">
      <div class="ask-box">
        <textarea 
          v-model="newQuestionContent" 
          placeholder="在这里留下你的困惑，让大家为你出谋划策..." 
          rows="3"
        ></textarea>
        <div class="ask-footer">
          <label class="anonymous-checkbox">
            <input type="checkbox" v-model="isAnonymous" /> 匿名投递
          </label>
          <button class="btn-ask" @click="handleAsk" :disabled="!newQuestionContent.trim() || loading">
            {{ loading ? '发布中...' : '投递树洞' }}
          </button>
        </div>
      </div>
  
      <div v-if="pageLoading" class="loading">正在开启树洞...</div>
      
      <div v-else class="question-list">
        <div v-for="q in questions" :key="q.id" class="question-card">
          <div class="q-header">
            <span class="q-author">来自：{{ q.authorName || '匿名路人' }}</span>
            <span class="q-date">{{ formatDate(q.createdAt) }}</span>
          </div>
          <p class="q-content">{{ q.content }}</p>
          
          <div class="q-actions">
            <button @click="toggleAnswers(q.id)">
              💬 {{ q.answerCount || 0 }} 个回答
            </button>
            
            <button v-if="Number(q.authorId) !== Number(currentUserId)" @click="openReplyInput(q.id)">
              我也来解答
            </button>
            <span v-else class="my-q-tag">（我的提问）</span>
          </div>
  
          <div v-if="activeQid === q.id" class="answer-area">
            <div v-if="Number(q.authorId) !== Number(currentUserId)" class="answer-input">
              <input v-model="answerText" placeholder="温柔的回答会给他人力量..." />
              <button @click="handleAnswer(q.id)" :disabled="!answerText.trim()">提交</button>
            </div>
            <div v-else class="my-q-hint">提示：您不能回答自己发布的问题</div>
            
            <div v-if="answersLoading" class="mini-loading">加载中...</div>
            <div v-else class="answer-list">
              <div v-for="ans in currentAnswers" :key="ans.id" class="ans-item">
                <span class="ans-user">{{ ans.authorName || '匿名大师' }}:</span>
                <span class="ans-text">{{ ans.content }}</span>
              </div>
              <p v-if="currentAnswers.length === 0" class="no-ans">暂无解答，快来抢沙发~</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { getQuestions, askQuestion, getAnswers, submitAnswer } from '../api/qna';
  
  const questions = ref([]);
  const currentAnswers = ref([]);
  const pageLoading = ref(true);
  const answersLoading = ref(false);
  const loading = ref(false);
  
  const newQuestionContent = ref('');
  const isAnonymous = ref(true);
  const activeQid = ref(null);
  const answerText = ref('');
  
  // 获取当前登录用户 ID
  const currentUserId = ref(localStorage.getItem('userId'));
  
  const fetchQuestions = async () => {
    pageLoading.value = true;
    try {
      const res = await getQuestions();
      questions.value = res;
    } catch (e) {
      console.error(e);
    } finally {
      pageLoading.value = false;
    }
  };
  
  const handleAsk = async () => {
    if (!newQuestionContent.value.trim()) return;
    loading.value = true;
    try {
      await askQuestion(newQuestionContent.value, isAnonymous.value); 
      newQuestionContent.value = '';
      await fetchQuestions();
    } catch (e) {
      console.error(e);
    } finally {
      loading.value = false;
    }
  };
  
  const toggleAnswers = async (qid) => {
    if (activeQid.value === qid && currentAnswers.value.length > 0) {
      activeQid.value = null;
      return;
    }
    activeQid.value = qid;
    answersLoading.value = true;
    try {
      const res = await getAnswers(qid);
      currentAnswers.value = res;
    } finally {
      answersLoading.value = false;
    }
  };
  
  const openReplyInput = (qid) => {
    if (activeQid.value !== qid) {
      toggleAnswers(qid);
    }
  };
  
  const handleAnswer = async (qid) => {
    try {
      await submitAnswer(qid, answerText.value, true);
      answerText.value = '';
      const res = await getAnswers(qid);
      currentAnswers.value = res;
      // 更新本地列表计数
      const q = questions.value.find(item => item.id === qid);
      if (q) q.answerCount++;
    } catch (e) {
      console.error(e);
    }
  };
  
  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString();
  };
  
  onMounted(fetchQuestions);
  </script>
  
  <style scoped>
  .treehole-container { max-width: 800px; margin: 0 auto; }
  .ask-box { background: white; padding: 25px; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-bottom: 25px; }
  .ask-box textarea { width: 100%; border: 1px solid #f0f0f0; border-radius: 12px; padding: 15px; resize: none; font-size: 15px; outline: none; background: #fafafa; }
  .btn-ask { background: #2c3e50; color: white; border: none; padding: 10px 25px; border-radius: 20px; cursor: pointer; }
  .question-card { background: white; padding: 25px; border-radius: 16px; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.03); }
  .q-actions { margin-top: 20px; border-top: 1px solid #f5f5f5; padding-top: 15px; display: flex; gap: 25px; align-items: center; }
  .q-actions button { background: none; border: none; color: #5aa; cursor: pointer; font-size: 14px; font-weight: 500; }
  .my-q-tag { font-size: 12px; color: #faad14; background: #fff7e6; padding: 2px 8px; border-radius: 4px; border: 1px solid #ffe58f; }
  .my-q-hint { font-size: 12px; color: #999; margin-bottom: 10px; font-style: italic; }
  .answer-area { margin-top: 20px; background: #fcfcfc; border-radius: 12px; padding: 20px; border: 1px solid #f0f0f0; }
  .answer-input { display: flex; gap: 12px; margin-bottom: 20px; }
  .answer-input input { flex: 1; padding: 10px 15px; border: 1px solid #eee; border-radius: 8px; outline: none; }
  .answer-input button { background: #5aa; color: white; border: none; padding: 0 20px; border-radius: 8px; cursor: pointer; }
  .ans-item { margin-bottom: 12px; font-size: 14px; border-bottom: 1px dashed #eee; padding-bottom: 8px; }
  .ans-user { font-weight: 600; color: #555; margin-right: 8px; }
  .no-ans { color: #ccc; font-size: 13px; text-align: center; }
  </style>