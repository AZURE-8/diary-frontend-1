<template>
  <div class="detail-container">
    <button class="back-btn" @click="router.back()">← 返回</button>
    
    <div v-if="loading" class="loading-state">正在加载日记...</div>
    
    <div v-else-if="!diary" class="error-state">
      <p>日记加载失败或您没有访问权限。</p>
      <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
    </div>
    
    <div v-else class="diary-content-card">
      <div class="author-info" @click="router.push(`/app/u/${diary.author?.id}`)" style="cursor: pointer;">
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

            <div class="comment-actions" v-if="currentUserId && (currentUserId === comment.userId || detail.editable)">
               <button @click="handleDeleteComment(comment.id)" class="delete-comment-btn">删除</button>
            </div>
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
import { getComments, addComment, likeDiary, unlikeDiary, deleteComment } from '../api/commentlike'; // [修改] 引入 deleteComment
import { getMyInfo } from '../api/user'; // [新增] 引入获取用户信息接口

const route = useRoute();
const router = useRouter();

const diaryId = route.params.id;
const diary = ref(null); 
const detail = ref({}); 
const comments = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const newCommentContent = ref('');
const currentUserId = ref(null); // [新增] 存储当前登录用户ID

const fetchDiaryDetail = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    // [新增] 并在加载日记前先确保拿到当前用户ID，用于判断评论删除权限
    try {
      const userRes = await getMyInfo();
      // 假设结构是 ApiResponse<UserProfileDTO> -> data.user.id
      // 如果 request.js 返回 data: userRes 就是 { user: {...}, exp: ... }
      if (userRes && userRes.user) {
        currentUserId.value = userRes.user.id;
      }
    } catch (e) {
      console.warn("无法获取用户信息，评论删除功能可能受限");
    }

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
    // 本地追加评论，注意：后端返回的 commentDTO 最好包含 userId，否则刚发完的评论自己可能无法立即删除(直到刷新)
    // 临时修补：如果后端DTO没带userId，手动补上当前ID以便立即显示删除按钮
    if (!commentDTO.userId && currentUserId.value) {
        commentDTO.userId = currentUserId.value;
    }
    comments.value.unshift(commentDTO); 
    detail.value.commentCount++; 
  } catch (e) {
    console.error(e);
    alert('评论失败');
  }
};

// [新增] 删除评论逻辑
const handleDeleteComment = async (commentId) => {
  if (!confirm('确定要删除这条评论吗？')) return;
  
  try {
    await deleteComment(commentId);
    // 删除成功后，从本地列表移除，避免刷新页面
    comments.value = comments.value.filter(c => c.id !== commentId);
    detail.value.commentCount--;
  } catch (e) {
    alert(e.message || '删除失败');
  }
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

/* [新增] 删除按钮样式 */
.comment-actions {
  margin-top: 5px;
  text-align: right;
}
.delete-comment-btn {
  font-size: 12px;
  color: #ff4d4f;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}
.delete-comment-btn:hover {
  text-decoration: underline;
}
</style>