<template>
  <div class="profile-container">
    <div v-if="loading" class="loading-state">正在同步您的成就...</div>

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
        <div v-if="achievements.length === 0" class="empty-achievements"><p>尚未解锁任何成就。</p></div>
        <div class="achievement-grid" v-else>
          <div v-for="ach in achievements" :key="ach.achievementId" class="achievement-item">
            <div class="ach-icon">🏆</div>
            <div class="ach-info">
              <h4 class="ach-title">{{ ach.title }}</h4>
              <p class="ach-desc">{{ ach.description }}</p>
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
import { getMyInfo, getUserAchievements, uploadUserAvatar } from '../api/user'; // [修改] 引入 uploadUserAvatar
import request from '../utils/request';

const username = ref(localStorage.getItem('username') || '用户');
const userStats = ref({ exp: 0, level: 1, id: null, bio: '', email: '', avatarUrl: '' }); // [修改] 增加 avatarUrl 默认值
const achievements = ref([]);
const loading = ref(true);
const showEditModal = ref(false);
const updating = ref(false);

// [新增] 用于处理头像上传
const selectedFile = ref(null);
const previewAvatar = ref(null);

const editForm = reactive({ username: '', email: '', password: '', bio: '', avatarUrl: '' });

const expPercentage = computed(() => Math.min(Math.max((userStats.value.exp || 0) % 100, 5), 100));

// [新增] 获取图片完整路径的辅助函数
const getImageUrl = (path) => {
  if (!path) return '';
  // 如果已经是 http 开头，直接返回
  if (path.startsWith('http')) return path;
  // 提取文件名并拼接后端静态资源路径
  const filename = path.split(/[/\\]/).pop();
  return `/uploads/${filename}`;
};

const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getMyInfo();
    if (res && res.user) {
      userStats.value = { 
        ...res.user, 
        exp: res.exp || 0, 
        level: res.level || 1,
        id: res.user.id 
      };
      username.value = res.user.username;
      
      if (userStats.value.id > 0) {
        achievements.value = await getUserAchievements(userStats.value.id);
      }
    }
  } catch (error) {
    console.error("加载个人资料失败:", error);
  } finally {
    loading.value = false;
  }
};

const openEditModal = () => {
  editForm.username = username.value;
  editForm.email = userStats.value.email || '';
  editForm.bio = userStats.value.bio || '';
  editForm.avatarUrl = userStats.value.avatarUrl || ''; // 保留原有头像路径
  editForm.password = '';
  
  // 重置文件选择
  selectedFile.value = null;
  // 如果有原头像，显示原头像，否则不显示预览
  previewAvatar.value = userStats.value.avatarUrl ? getImageUrl(userStats.value.avatarUrl) : null;
  
  showEditModal.value = true;
};

// [新增] 处理文件选择
const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile.value = file;
    // 生成本地预览
    const reader = new FileReader();
    reader.onload = (e) => previewAvatar.value = e.target.result;
    reader.readAsDataURL(file);
  }
};

const handleUpdate = async () => {
  if (!userStats.value.id || userStats.value.id === -1) {
    alert('当前用户信息异常，请尝试重新登录');
    return;
  }

  updating.value = true;
  try {
    // 1. 如果选择了新图片，先上传图片
    if (selectedFile.value) {
      const formData = new FormData();
      formData.append('file', selectedFile.value);
      const avatarUrlRes = await uploadUserAvatar(formData);
      // 后端直接返回字符串 URL，或者 ApiResponse (看 request.js 处理)
      // 根据 request.js，如果返回的是 ApiResponse.data，那么这里直接就是 url 字符串
      // 假设 request.js 拦截器返回 response.data.data 或 response.data
      // 这里根据 UserController，返回的是 ApiResponse.ok(url)，request.js 会返回 url 字符串
      editForm.avatarUrl = avatarUrlRes; 
    }

    const isCritical = editForm.username !== username.value || editForm.password;
    
    // 2. 更新文本信息 (包含新头像 URL)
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
  } finally {
    updating.value = false;
  }
};

onMounted(fetchData);
</script>

<style scoped>
.profile-container { max-width: 800px; margin: 0 auto; padding: 20px; }
.user-info-card { background: white; padding: 30px; border-radius: 20px; display: flex; align-items: center; gap: 25px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px; }

/* [修改] 头像样式 */
.avatar-wrapper { position: relative; }
.avatar-circle { width: 80px; height: 80px; background: #5aa; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; }
.avatar-img { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #eee; }

.level-badge { position: absolute; bottom: -5px; right: -5px; background: #faad14; color: white; font-size: 10px; padding: 2px 6px; border-radius: 10px; border: 2px solid white; font-weight: bold; }

.name-row { display: flex; align-items: center; gap: 15px; }
.edit-btn { background: #f0f2f5; border: none; padding: 5px 12px; border-radius: 12px; font-size: 12px; cursor: pointer; color: #666; transition: 0.2s; }
.edit-btn:hover { background: #e6e8eb; }

.bio { font-size: 14px; color: #999; margin-top: 8px; }

/* Modal Styles */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(2px); }
.edit-modal { background: white; padding: 30px; border-radius: 16px; width: 400px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
.form-group { margin-bottom: 15px; }
.form-group label { display: block; margin-bottom: 5px; font-size: 13px; color: #666; }
.form-group input, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; box-sizing: border-box; transition: 0.3s; }
.form-group input:focus, .form-group textarea:focus { border-color: #5aa; outline: none; }

/* [新增] 头像上传样式 */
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

.stats-section { background: white; padding: 25px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 25px; }
.progress-container { height: 12px; background: #f0f0f0; border-radius: 6px; overflow: hidden; }
.progress-bar { height: 100%; background: linear-gradient(90deg, #5aa, #88d8d8); transition: width 0.5s ease; }
.achievement-section { margin-top: 20px; }
.achievement-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; margin-top: 15px; }
.achievement-item { background: white; padding: 15px; border-radius: 12px; display: flex; align-items: center; gap: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.03); }
.ach-icon { font-size: 24px; }
.ach-title { margin: 0 0 4px 0; font-size: 14px; color: #333; }
.ach-desc { margin: 0; font-size: 12px; color: #999; }
.empty-achievements { color: #ccc; font-style: italic; }
</style>