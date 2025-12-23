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

      <div class="content-layout">
        
        <div class="left-column">
          <div class="list-header">
            <h3>Ta 的公开日记</h3>
            <div class="search-box">
              <input 
                v-model="keyword" 
                @keyup.enter="handleSearch" 
                placeholder="搜索..." 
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
                <p class="diary-preview">{{ diary.content.slice(0, 60) }}...</p>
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
        </div>

        <div class="right-column">
          <div class="guestbook-section">
            <h3>留言板</h3>
            
            <div class="message-input-box">
              <textarea 
                v-model="newMessage" 
                placeholder="给 Ta 留个言吧..." 
                rows="3"
              ></textarea>
              <button @click="handlePostMessage" :disabled="sendingMessage">
                {{ sendingMessage ? '发送中...' : '留言' }}
              </button>
            </div>

            <div class="message-list">
              <div v-if="messages.length === 0" class="empty-msg">暂时还没人留言，抢个沙发？</div>
              
              <div v-for="msg in messages" :key="msg.id" class="message-item">
                <div class="msg-avatar">
                   <img v-if="msg.senderAvatarUrl" :src="getImageUrl(msg.senderAvatarUrl)" />
                   <span v-else>{{ msg.senderName.charAt(0).toUpperCase() }}</span>
                </div>
                <div class="msg-content-wrapper">
                  <div class="msg-header">
                    <span class="msg-user" @click="$router.push(`/app/u/${msg.senderId}`)">{{ msg.senderName }}</span>
                    <span class="msg-time">{{ formatDateSimple(msg.createdAt) }}</span>
                  </div>
                  <p class="msg-text">{{ msg.content }}</p>
                  <button v-if="msg.canDelete" class="delete-msg-btn" @click="handleDeleteMessage(msg.id)">删除</button>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getUserPublicProfile, getUserMessages, postUserMessage, deleteUserMessage } from '../api/user';
import { getUserPublicDiariesPage } from '../api/diary';

const route = useRoute();
const userId = route.params.userId;

const userInfo = ref(null);
const diaries = ref([]);
const messages = ref([]); 

const loadingProfile = ref(true);
const loadingDiaries = ref(false);
const sendingMessage = ref(false);

const keyword = ref('');
const currentPage = ref(0);
const totalPages = ref(0);
const newMessage = ref(''); 

const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const filename = path.split(/[/\\]/).pop();
  return `/uploads/${filename}`;
};

const formatDate = (iso) => new Date(iso).toLocaleDateString();
const formatDateSimple = (iso) => {
  const d = new Date(iso);
  return `${d.getMonth()+1}-${d.getDate()} ${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
}

//加载用户资料
const fetchProfile = async () => {
  try {
    const res = await getUserPublicProfile(userId);
    userInfo.value = res;
  } catch (e) { console.error(e); } 
  finally { loadingProfile.value = false; }
};

//加载日记列表
const fetchDiaries = async (page = 0) => {
  loadingDiaries.value = true;
  try {
    const res = await getUserPublicDiariesPage(userId, page, 5, keyword.value); 
    diaries.value = res.content;
    totalPages.value = res.totalPages;
    currentPage.value = res.number;
  } catch (e) { console.error(e); } 
  finally { loadingDiaries.value = false; }
};

//加载留言板
const fetchMessages = async () => {
  try {
    const res = await getUserMessages(userId);
    messages.value = res;
  } catch (e) { console.error("加载留言失败", e); }
};

//发送留言
const handlePostMessage = async () => {
  if (!newMessage.value.trim()) return alert("写点什么再发送吧~");
  sendingMessage.value = true;
  try {
    const newMsg = await postUserMessage(userId, newMessage.value);
    messages.value.unshift(newMsg); // 添加到列表头部
    newMessage.value = '';
  } catch (e) {
    alert("留言失败：" + (e.message || "未知错误"));
  } finally {
    sendingMessage.value = false;
  }
};

//删除留言
const handleDeleteMessage = async (msgId) => {
  if(!confirm("确定删除这条留言吗？")) return;
  try {
    await deleteUserMessage(msgId);
    messages.value = messages.value.filter(m => m.id !== msgId);
  } catch(e) {
    alert("删除失败");
  }
};

const handleSearch = () => {
  currentPage.value = 0;
  fetchDiaries(0);
};

const changePage = (delta) => {
  fetchDiaries(currentPage.value + delta);
};

watch(() => route.params.userId, (newId) => {
  if (newId) window.location.reload(); 
});

onMounted(() => {
  fetchProfile();
  fetchDiaries();
  fetchMessages(); // 页面加载时获取留言
});
</script>

<style scoped>
.profile-container { max-width: 1000px; margin: 0 auto; padding: 20px; }
.back-btn { background: none; border: none; color: #666; cursor: pointer; margin-bottom: 10px; font-size: 16px; }

.user-header { display: flex; align-items: center; gap: 20px; padding: 30px; background: white; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
.avatar-large { position: relative; width: 80px; height: 80px; border-radius: 50%; background: #5aa; color: white; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; flex-shrink: 0; }
.avatar-large img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.level-badge { position: absolute; bottom: -5px; right: -5px; background: #faad14; color: white; font-size: 10px; padding: 2px 6px; border-radius: 10px; border: 2px solid white; font-weight: bold; }
.user-info h1 { margin: 0 0 8px 0; font-size: 24px; color: #333; }
.bio { color: #888; margin: 0; font-size: 14px; line-height: 1.5; }

.divider { border: 0; border-top: 1px solid #eee; margin: 20px 0; }

.content-layout { display: flex; gap: 20px; align-items: flex-start; }
.left-column { flex: 2; min-width: 0; }
.right-column { flex: 1; min-width: 300px; position: sticky; top: 20px; }

.list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.search-box input { padding: 6px 12px; border: 1px solid #ddd; border-radius: 15px; font-size: 13px; width: 150px; }
.search-box button { background: none; border: none; cursor: pointer; }

.diary-card { background: white; padding: 15px; border-radius: 12px; margin-bottom: 15px; cursor: pointer; transition: 0.2s; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; gap: 10px; }
.diary-card:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.08); }
.diary-main { flex: 1; }
.diary-title { margin: 0 0 5px 0; font-size: 16px; color: #333; }
.diary-preview { font-size: 13px; color: #666; margin-bottom: 8px; }
.diary-thumb { width: 60px; height: 60px; border-radius: 6px; overflow: hidden; }
.diary-thumb img { width: 100%; height: 100%; object-fit: cover; }

.guestbook-section { background: white; padding: 20px; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
.guestbook-section h3 { margin-top: 0; margin-bottom: 15px; font-size: 18px; color: #2c3e50; }

.message-input-box { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
.message-input-box textarea { width: 100%; padding: 10px; border: 1px solid #eee; border-radius: 8px; resize: none; font-family: inherit; box-sizing: border-box; }
.message-input-box textarea:focus { border-color: #5aa; outline: none; }
.message-input-box button { align-self: flex-end; background: #5aa; color: white; border: none; padding: 6px 16px; border-radius: 15px; cursor: pointer; font-size: 13px; }
.message-input-box button:disabled { background: #ccc; cursor: not-allowed; }

.message-list { max-height: 500px; overflow-y: auto; padding-right: 5px; }
.empty-msg { text-align: center; color: #bbb; font-size: 13px; margin-top: 20px; }

.message-item { display: flex; gap: 10px; border-bottom: 1px solid #f5f5f5; padding: 12px 0; }
.message-item:last-child { border-bottom: none; }
.msg-avatar { width: 36px; height: 36px; border-radius: 50%; background: #eee; color: #666; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold; flex-shrink: 0; }
.msg-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.msg-content-wrapper { flex: 1; }
.msg-header { display: flex; justify-content: space-between; margin-bottom: 4px; }
.msg-user { font-size: 13px; font-weight: bold; color: #333; cursor: pointer; }
.msg-user:hover { color: #5aa; }
.msg-time { font-size: 11px; color: #bbb; }
.msg-text { font-size: 13px; color: #555; margin: 0; line-height: 1.4; word-break: break-all; }
.delete-msg-btn { margin-top: 5px; background: none; border: none; color: #ff4d4f; font-size: 11px; cursor: pointer; padding: 0; }
.delete-msg-btn:hover { text-decoration: underline; }

@media (max-width: 768px) {
  .content-layout { flex-direction: column; }
  .right-column { width: 100%; position: static; }
}
</style>