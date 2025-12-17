<template>
  <div class="detail-container">
    <button class="back-btn" @click="router.back()">← 返回</button>
    
    <div v-if="loading" class="loading-state">正在加载日记...</div>
    
    <div v-else-if="!diary" class="error-state">
      <p>日记加载失败或您没有访问权限。</p>
      <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
    </div>
    
    <div v-else class="diary-content-card">
      <div class="author-info">
        <span class="avatar-placeholder">{{ diary.author?.username?.slice(0, 1).toUpperCase() }}</span>
        <div class="meta">
          <span class="username">{{ diary.author?.username }}</span>
          <span class="date">{{ formatDate(diary.createdAt) }}</span>
        </div>
      </div>
      
      <h1 class="title">{{ diary.title }}</h1>
      <div class="tags">
        <span v-for="tag in diary.tags" :key="tag.id" class="tag">#{{ tag.name }}</span>
      </div>
      
      <img v-if="diary.imageUrl" :src="getImageUrl(diary.imageUrl)" alt="日记配图" class="diary-image" />
      
      <p class="content">{{ diary.content }}</p>
      
      <div class="interaction-bar">
        <button :class="{ 'liked': detail.liked }" @click="handleLike" class="like-btn" :disabled="!diary.id">
          ❤️ {{ detail.liked ? '已点赞' : '点赞' }} ({{ diary.likeCount }})
        </button>
        <span class="comment-count">💬 评论 ({{ detail.commentCount }})</span>
        
        <span v-if="detail.editable" class="editable-actions">
           | <button class="edit-btn">编辑</button>
           | <button class="delete-btn" @click="handleDeleteDiary">删除</button>
        </span>
      </div>
      
      <hr />
      
      <div class="comments-section">
        <h3>评论区</h3>
        <div class="comment-form">
          <textarea v-model="newCommentContent" placeholder="写下你的想法..." rows="3"></textarea>
          <button @click="handleAddComment" :disabled="!newCommentContent.trim() || !diary.id">发表</button>
        </div>
        
        <div class="comment-list">
          <div v-for="comment in comments" :key="comment.id" class="comment-item">
            <div class="comment-header">
              <span class="comment-username">{{ comment.username }}</span>
              <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
            </div>
            <p class="comment-content">{{ comment.content }}</p>
          </div>
          <p v-if="comments.length === 0" class="no-comments">暂无评论</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getDiaryDetail, deleteDiary } from '../api/diary'; 
import { getComments, addComment, likeDiary, unlikeDiary } from '../api/commentlike'; 

const route = useRoute();
const router = useRouter();

const diaryId = route.params.id;
const diary = ref(null); 
const detail = ref({}); 
const comments = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const newCommentContent = ref('');

const fetchDiaryDetail = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    const res = await getDiaryDetail(diaryId); 
    diary.value = res.diary;
    detail.value = res; 
    await fetchComments();
  } catch (error) {
    // 捕获权限不足或其他加载错误
    errorMsg.value = error.message || '加载日记失败';
    diary.value = null; 
  } finally {
    loading.value = false;
  }
};

const fetchComments = async () => {
  try { comments.value = await getComments(diaryId); } catch (e) { comments.value = []; }
};

const getImageUrl = (path) => {
  if (!path) return '';
  const filename = path.split(/[/\\]/).pop();
  return `/uploads/${filename}`;
};

const formatDate = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString().slice(0, 5);
};

const handleAddComment = async () => {
  if (!newCommentContent.value.trim()) return;
  try {
    const commentDTO = await addComment(diaryId, newCommentContent.value.trim()); 
    newCommentContent.value = '';
    comments.value.unshift(commentDTO); 
    detail.value.commentCount++; 
  } catch (e) {}
};

const handleLike = async () => {
  try {
    let newCount;
    if (detail.value.liked) {
      newCount = await unlikeDiary(diaryId); 
      detail.value.liked = false;
    } else {
      newCount = await likeDiary(diaryId);
      detail.value.liked = true;
    }
    diary.value.likeCount = newCount; 
  } catch (e) {}
};

const handleDeleteDiary = async () => {
  if (confirm('确定要删除吗？')) {
    await deleteDiary(diaryId);
    router.push('/app/home');
  }
}

onMounted(fetchDiaryDetail);
</script>

<style scoped>
/* 样式保持不变 */
.detail-container { max-width: 800px; margin: 0 auto; padding: 20px; }
.back-btn { background: none; border: none; font-size: 16px; color: #5aa; margin-bottom: 20px; cursor: pointer; }
.diary-content-card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
.author-info { display: flex; align-items: center; margin-bottom: 30px; }
.avatar-placeholder { width: 44px; height: 44px; border-radius: 50%; background: #5aa; color: white; display: flex; justify-content: center; align-items: center; font-weight: bold; margin-right: 15px; }
.username { font-weight: 600; color: #2c3e50; }
.date { font-size: 12px; color: #999; }
.title { font-size: 28px; margin: 0 0 15px 0; color: #333; }
.tag { font-size: 14px; color: #5aa; background: #f0fafa; padding: 2px 8px; border-radius: 4px; margin-right: 10px; }
.diary-image { max-width: 100%; border-radius: 10px; margin-bottom: 25px; }
.content { font-size: 16px; line-height: 1.8; color: #444; white-space: pre-wrap; }
.interaction-bar { display: flex; align-items: center; gap: 20px; margin-top: 30px; }
.like-btn { font-size: 14px; background: none; border: none; cursor: pointer; color: #888; }
.like-btn.liked { color: #ff4d4f; }
.error-state, .loading-state { text-align: center; padding: 60px 20px; background: white; border-radius: 16px; color: #ff4d4f; }
.comment-form { display: flex; flex-direction: column; margin-top: 20px; }
.comment-form textarea { margin-bottom: 10px; padding: 10px; border-radius: 8px; border: 1px solid #ddd; }
.comment-form button { align-self: flex-end; padding: 8px 20px; background: #2c3e50; color: white; border-radius: 20px; border: none; cursor: pointer; }
.comment-item { border-bottom: 1px solid #eee; padding: 15px 0; }
</style>