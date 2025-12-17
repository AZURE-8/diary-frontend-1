<template>
    <div class="modal-overlay" v-if="visible" @click.self="close">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEdit ? '编辑日记' : '书写新篇章' }}</h3>
          <button class="close-icon" @click="close">×</button>
        </div>
        
        <div class="modal-body">
          <input 
            v-model="form.title" 
            type="text" 
            placeholder="起个标题吧..." 
            class="input-title" 
          />
  
          <textarea 
            v-model="form.content" 
            placeholder="记录这一刻的想法..." 
            rows="8" 
            class="input-content"
          ></textarea>
  
          <div class="tags-input-wrapper">
            <span class="label">标签：</span>
            <input 
              v-model="tagInput" 
              type="text" 
              placeholder="心情, 旅行 (用逗号分隔)" 
              class="input-tag" 
            />
          </div>
  
          <div class="visibility-wrapper">
            <span class="label">谁可见：</span>
            <select v-model="form.visibility">
              <option value="PRIVATE">🔒 仅自己可见</option>
              <option value="PUBLIC">🌍 公开分享</option>
              <option value="SEMI_PRIVATE">🤝 半私密 (可交换)</option>
            </select>
          </div>
  
          <div class="upload-section">
            <label class="upload-btn">
              <span v-if="!imagePreview">📸 添加照片</span>
              <img v-else :src="imagePreview" class="preview-img" />
              <input type="file" @change="handleFileChange" accept="image/*" hidden />
            </label>
            <button v-if="imagePreview" @click="clearImage" class="btn-remove-img">移除图片</button>
          </div>
        </div>
  
        <div class="modal-footer">
          <button class="btn-secondary" @click="close">取消</button>
          <button class="btn-primary" @click="submit" :disabled="loading">
            {{ loading ? '保存中...' : '发布日记' }}
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, computed, watch } from 'vue';
  
  const props = defineProps({
    visible: Boolean,
    editData: Object
  });
  
  const emit = defineEmits(['close', 'submit']);
  
  const loading = ref(false);
  const imageFile = ref(null);
  const imagePreview = ref(null);
  const tagInput = ref('');
  
  const form = reactive({
    title: '',
    content: '',
    visibility: 'PRIVATE'
  });
  
  const isEdit = computed(() => !!props.editData);
  
  // 核心修复：监听 visible 的变化来重置或回填数据
  watch(() => props.visible, (newVal) => {
    if (newVal) {
      if (props.editData) {
        form.title = props.editData.title;
        form.content = props.editData.content;
        form.visibility = props.editData.visibility;
        tagInput.value = props.editData.tags ? props.editData.tags.map(t => t.name).join(', ') : '';
        imagePreview.value = props.editData.imageUrl ? `/uploads/${props.editData.imageUrl.split(/[/\\]/).pop()}` : null;
      } else {
        resetForm();
      }
    }
  });
  
  const resetForm = () => {
    form.title = '';
    form.content = '';
    form.visibility = 'PRIVATE';
    tagInput.value = '';
    imageFile.value = null;
    imagePreview.value = null;
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      imageFile.value = file;
      const reader = new FileReader();
      reader.onload = (e) => imagePreview.value = e.target.result;
      reader.readAsDataURL(file);
    }
  };
  
  const clearImage = () => {
    imageFile.value = null;
    imagePreview.value = null;
  };
  
  const close = () => {
    emit('close');
  };
  
  const submit = () => {
    if (!form.title.trim() || !form.content.trim()) {
      alert('标题和内容都不能为空哦');
      return;
    }
    // 处理标签，兼容中英文逗号
    const tags = tagInput.value.split(/[,，]/).map(t => t.trim()).filter(t => t);
    
    emit('submit', {
      ...form,
      tags,
      imageFile: imageFile.value
    });
  };
  </script>
  
  <style scoped>
  .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000; backdrop-filter: blur(4px); }
  .modal-content { background: white; width: 90%; max-width: 600px; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.2); overflow: hidden; }
  
  .modal-header { padding: 20px 25px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
  .close-icon { background: none; border: none; font-size: 28px; cursor: pointer; color: #ccc; }
  
  .modal-body { padding: 25px; display: flex; flex-direction: column; gap: 15px; }
  
  .input-title { width: 100%; border: none; border-bottom: 2px solid #f0f0f0; padding: 10px 0; font-size: 20px; font-weight: 600; outline: none; box-sizing: border-box; }
  .input-title:focus { border-color: #5aa; }
  
  .input-content { width: 100%; border: 1px solid #f0f0f0; border-radius: 8px; padding: 15px; font-size: 15px; outline: none; background: #fafafa; box-sizing: border-box; resize: none; }
  
  .label { font-size: 14px; color: #888; margin-right: 10px; width: 60px; display: inline-block; }
  .input-tag, select { padding: 8px 12px; border: 1px solid #eee; border-radius: 6px; outline: none; flex: 1; }
  
  .tags-input-wrapper, .visibility-wrapper { display: flex; align-items: center; }
  
  .upload-section { margin-top: 10px; display: flex; align-items: center; gap: 15px; }
  .upload-btn { border: 2px dashed #eee; border-radius: 8px; padding: 15px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex: 1; min-height: 50px; }
  .preview-img { max-height: 100px; border-radius: 4px; }
  .btn-remove-img { color: #ff4d4f; border: none; background: none; cursor: pointer; font-size: 12px; }
  
  .modal-footer { padding: 20px 25px; background: #fcfcfc; text-align: right; }
  .btn-secondary { background: none; border: none; padding: 10px 20px; color: #999; cursor: pointer; }
  .btn-primary { background: #2c3e50; color: white; border: none; padding: 10px 25px; border-radius: 25px; cursor: pointer; }
  .btn-primary:disabled { background: #ccc; }
  </style>