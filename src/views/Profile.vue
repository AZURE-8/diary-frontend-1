<template>
  <div class="profile-container">
    <div v-if="loading" class="loading-state">正在同步您的数据...</div>

    <template v-else>
      <div class="user-info-card">
        <div class="avatar-wrapper">
          <img 
            v-if="userStats.avatarUrl" 
            :src="getImageUrl(userStats.avatarUrl)" 
            class="avatar-img" 
            alt="avatar" 
          />
          <div v-else class="avatar-circle">{{ username.slice(0, 1).toUpperCase() }}</div>
          
          <div class="level-badge">Lv.{{ userStats.level }}</div>
        </div>
        <div class="user-text">
          <div class="name-row">
            <h2>{{ username }}</h2>
            <button class="edit-btn" @click="openEditModal">编辑资料</button>
          </div>
          <p class="bio">{{ userStats.bio || '在这个喧嚣的世界，写下属于你的安静。' }}</p>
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
      </div>

      <div class="achievement-section">
        <h3>成就勋章墙</h3>
        <div v-if="achievements.length === 0" class="empty-achievements"><p>尚未解锁任何成就，快去探索吧！</p></div>
        <div class="achievement-grid" v-else>
          <div v-for="ach in achievements" :key="ach.achievementId" class="achievement-item">
            <div class="ach-icon">🏅</div>
            <div class="ach-info">
              <h4 class="ach-title">{{ ach.title }}</h4>
              <p class="ach-desc">{{ ach.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="guestbook-section">
        <h3>我的留言板</h3>
        <p class="subtitle">收到的留言 ({{ messages.length }})</p>
        
        <div v-if="loadingMessages" class="loading-state-small">加载留言...</div>
        <div v-else class="message-list">
          <div v-if="messages.length === 0" class="empty-msg">
            暂时还没有收到留言哦~
          </div>

          <div v-for="msg in messages" :key="msg.id" class="message-item">
            <div class="msg-avatar" @click="goToUser(msg.senderId)" title="查看Ta的主页">
               <img v-if="msg.senderAvatarUrl" :src="getImageUrl(msg.senderAvatarUrl)" />
               <span v-else>{{ msg.senderName?.charAt(0).toUpperCase() }}</span>
            </div>
            <div class="msg-content-wrapper">
              <div class="msg-header">
                <span class="msg-user" @click="goToUser(msg.senderId)">
                  {{ msg.senderName }}
                </span>
                <span class="msg-time">{{ formatDateSimple(msg.createdAt) }}</span>
              </div>
              <p class="msg-text">{{ msg.content }}</p>
              
              <button class="delete-msg-btn" @click="handleDeleteMessage(msg.id)">
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
      <div class="edit-modal">
        <h3>修改资料</h3>
        
        <div class="form-group avatar-upload-group">
          <label>头像</label>
          <div class="avatar-upload-wrapper">
            <img 
              v-if="previewAvatar" 
              :src="previewAvatar" 
              class="avatar-preview" 
            />
            <div v-else class="avatar-placeholder-edit">
              {{ editForm.username ? editForm.username.slice(0,1).toUpperCase() : '?' }}
            </div>
            <input type="file" @change="handleFileChange" accept="image/*" class="file-input"/>
            <span class="upload-hint">点击更换</span>
          </div>
        </div>

        <div class="form-group">
          <label>用户名 (修改后需重新登录)</label>
          <input v-model="editForm.username" type="text" />
        </div>
        <div class="form-group">
          <label>邮箱</label>
          <input v-model="editForm.email" type="email" />
        </div>
        <div class="form-group">
          <label>新密码 (不改请留空)</label>
          <input v-model="editForm.password" type="password" placeholder="******" />
        </div>
        <div class="form-group">
          <label>个人简介</label>
          <textarea v-model="editForm.bio" rows="3"></textarea>
        </div>
        <div class="modal-footer">
          <button @click="showEditModal = false" class="btn-cancel">取消</button>
          <button class="btn-save" @click="handleUpdate" :disabled="updating">
            {{ updating ? '保存中...' : '确认修改' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
// 引入原有的接口 + 新增的留言板接口
import { getMyInfo, getUserAchievements, uploadUserAvatar, getUserMessages, deleteUserMessage } from '../api/user';
import request from '../utils/request';

const router = useRouter();

// --- 状态定义 ---
const username = ref(localStorage.getItem('username') || '用户');
const userStats = ref({ exp: 0, level: 1, id: null, bio: '', email: '', avatarUrl: '' });
const achievements = ref([]);
const messages = ref([]); // 留言列表

const loading = ref(true);
const loadingMessages = ref(false);
const showEditModal = ref(false);
const updating = ref(false);

// 编辑表单相关
const selectedFile = ref(null);
const previewAvatar = ref(null);
const editForm = reactive({ username: '', email: '', password: '', bio: '', avatarUrl: '' });

// 计算经验条百分比
const expPercentage = computed(() => Math.min(Math.max((userStats.value.exp || 0) % 100, 5), 100));

// --- 辅助函数 ---
const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const filename = path.split(/[/\\]/).pop();
  return `/uploads/${filename}`;
};

const formatDateSimple = (iso) => {
  const d = new Date(iso);
  return `${d.getMonth()+1}-${d.getDate()} ${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
};

const goToUser = (uid) => {
  router.push(`/app/u/${uid}`);
};

// --- 数据获取 ---
const fetchData = async () => {
  loading.value = true;
  try {
    // 1. 获取基本信息
    const res = await getMyInfo();
    if (res && res.user) {
      userStats.value = { 
        ...res.user, 
        exp: res.exp || 0, 
        level: res.level || 1,
        id: res.user.id 
      };
      username.value = res.user.username;
      
      // 2. 获取成就
      if (userStats.value.id > 0) {
        achievements.value = await getUserAchievements(userStats.value.id);
        // 3. 获取留言板
        fetchGuestbookMessages(userStats.value.id);
      }
    }
  } catch (error) {
    console.error("加载个人资料失败:", error);
  } finally {
    loading.value = false;
  }
};

const fetchGuestbookMessages = async (userId) => {
  loadingMessages.value = true;
  try {
    const res = await getUserMessages(userId);
    messages.value = res;
  } catch (e) {
    console.error("留言加载失败", e);
  } finally {
    loadingMessages.value = false;
  }
};

// --- 留言删除 ---
const handleDeleteMessage = async (msgId) => {
  if (!confirm("确定要删除这条留言吗？")) return;
  try {
    await deleteUserMessage(msgId);
    // 前端移除
    messages.value = messages.value.filter(m => m.id !== msgId);
  } catch (e) {
    alert("删除失败");
  }
};

// --- 编辑资料逻辑 (保持原版) ---
const openEditModal = () => {
  editForm.username = username.value;
  editForm.email = userStats.value.email || '';
  editForm.bio = userStats.value.bio || '';
  editForm.avatarUrl = userStats.value.avatarUrl || '';
  editForm.password = '';
  selectedFile.value = null;
  previewAvatar.value = userStats.value.avatarUrl ? getImageUrl(userStats.value.avatarUrl) : null;
  showEditModal.value = true;
};

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => previewAvatar.value = e.target.result;
    reader.readAsDataURL(file);
  }
};

const handleUpdate = async () => {
  if (!userStats.value.id) return;
  updating.value = true;
  try {
    if (selectedFile.value) {
      const formData = new FormData();
      formData.append('file', selectedFile.value);
      const avatarUrlRes = await uploadUserAvatar(formData);
      editForm.avatarUrl = avatarUrlRes; 
    }
    const isCritical = editForm.username !== username.value || editForm.password;
    await request({ 
      url: `/api/users/${userStats.value.id}`, 
      method: 'put', 
      data: editForm 
    });

    if (isCritical) {
      alert('核心资料已修改，请重新登录');
      localStorage.clear();
      window.location.href = '/login';
    } else {
      await fetchData();
      showEditModal.value = false;
      alert('更新成功');
    }
  } catch (e) {
    console.error("更新失败:", e);
    alert("更新失败: " + e.message);
  } finally {
    updating.value = false;
  }
};

onMounted(fetchData);
</script>

<style scoped>
.profile-container { max-width: 800px; margin: 0 auto; padding: 20px; }

/* 1. 用户信息卡片 */
.user-info-card { background: white; padding: 30px; border-radius: 20px; display: flex; align-items: center; gap: 25px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px; }
.avatar-wrapper { position: relative; }
.avatar-circle { width: 80px; height: 80px; background: #5aa; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; }
.avatar-img { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #eee; }
.level-badge { position: absolute; bottom: -5px; right: -5px; background: #faad14; color: white; font-size: 10px; padding: 2px 6px; border-radius: 10px; border: 2px solid white; font-weight: bold; }
.name-row { display: flex; align-items: center; gap: 15px; }
.edit-btn { background: #f0f2f5; border: none; padding: 5px 12px; border-radius: 12px; font-size: 12px; cursor: pointer; color: #666; transition: 0.2s; }
.edit-btn:hover { background: #e6e8eb; }
.bio { font-size: 14px; color: #999; margin-top: 8px; }

/* 2. 经验条 */
.stats-section { background: white; padding: 25px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px; }
.section-header { display: flex; justify-content: space-between; margin-bottom: 10px; }
.section-header h3 { margin: 0; font-size: 16px; color: #333; }
.exp-text { font-size: 14px; color: #5aa; font-weight: bold; }
.progress-container { height: 12px; background: #f0f0f0; border-radius: 6px; overflow: hidden; }
.progress-bar { height: 100%; background: linear-gradient(90deg, #5aa, #88d8d8); transition: width 0.5s ease; }

/* 3. 成就墙 */
.achievement-section { background: white; padding: 25px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px; }
.achievement-section h3 { margin: 0 0 15px 0; font-size: 18px; color: #2c3e50; }
.achievement-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px; }
.achievement-item { background: #f9f9f9; padding: 15px; border-radius: 12px; display: flex; align-items: center; gap: 10px; border: 1px solid #eee; }
.ach-icon { font-size: 24px; }
.ach-title { margin: 0 0 4px 0; font-size: 14px; color: #333; font-weight: bold; }
.ach-desc { margin: 0; font-size: 12px; color: #888; }
.empty-achievements { color: #ccc; font-style: italic; text-align: center; padding: 20px; }

/* 4. 留言板 (新) */
.guestbook-section { background: white; padding: 25px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 40px; }
.guestbook-section h3 { margin: 0 0 5px 0; font-size: 18px; color: #2c3e50; }
.subtitle { margin: 0 0 20px 0; font-size: 12px; color: #999; }
.message-list { max-height: 500px; overflow-y: auto; }
.empty-msg { text-align: center; color: #bbb; font-size: 13px; padding: 30px 0; }
.message-item { display: flex; gap: 15px; border-bottom: 1px solid #f5f5f5; padding: 15px 0; }
.message-item:last-child { border-bottom: none; }
.msg-avatar { width: 40px; height: 40px; border-radius: 50%; background: #eee; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: bold; color: #666; flex-shrink: 0; }
.msg-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.msg-content-wrapper { flex: 1; }
.msg-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
.msg-user { font-size: 14px; font-weight: bold; color: #333; cursor: pointer; }
.msg-user:hover { color: #5aa; }
.msg-time { font-size: 12px; color: #bbb; }
.msg-text { font-size: 14px; color: #555; line-height: 1.5; margin: 0 0 8px 0; }
.delete-msg-btn { background: none; border: none; color: #ff4d4f; font-size: 12px; cursor: pointer; padding: 0; opacity: 0.6; transition: 0.2s; }
.delete-msg-btn:hover { opacity: 1; text-decoration: underline; }

/* Modal Styles */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(2px); }
.edit-modal { background: white; padding: 30px; border-radius: 16px; width: 400px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
.form-group { margin-bottom: 15px; }
.form-group label { display: block; margin-bottom: 5px; font-size: 13px; color: #666; }
.form-group input, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; box-sizing: border-box; transition: 0.3s; }
.form-group input:focus, .form-group textarea:focus { border-color: #5aa; outline: none; }
.avatar-upload-group { display: flex; flex-direction: column; align-items: center; margin-bottom: 20px; }
.avatar-upload-wrapper { position: relative; width: 80px; height: 80px; cursor: pointer; }
.avatar-preview { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 2px solid #eee; }
.avatar-placeholder-edit { width: 100%; height: 100%; background: #eee; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; color: #999; }
.file-input { position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.upload-hint { display: block; text-align: center; font-size: 12px; color: #5aa; margin-top: 5px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
.btn-save { background: #2c3e50; color: white; border: none; padding: 8px 25px; border-radius: 20px; cursor: pointer; transition: 0.3s; }
.btn-save:disabled { background: #ccc; }
.btn-cancel { background: none; border: none; color: #999; cursor: pointer; padding: 8px 15px; }
</style>