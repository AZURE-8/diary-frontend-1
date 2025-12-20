// src/api/user.js
import request from '../utils/request';

// 获取当前登录用户的信息
export function getMyInfo() {
  return request({
    url: '/api/users/me', // 注意： request.js baseURL 若为空，这里最好带上 /api 前缀，或者保持原样如果 baseURL 包含了 /api
    method: 'get'
  });
}

// 获取指定用户的成就列表
export function getUserAchievements(userId) {
  return request({
    url: `/api/users/${userId}/achievements`,
    method: 'get'
  });
}

// [新增] 上传头像接口
export function uploadUserAvatar(formData) {
  return request({
    url: '/api/users/upload/avatar',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

// 更新个人资料
export function updateProfile(userId, data) {
  return request({
    url: `/api/users/${userId}`,
    method: 'put',
    data // { username, password, email, avatarUrl, bio }
  });
}

// [新增] 获取他人公开资料
export function getUserPublicProfile(userId) {
  return request({
    url: `/api/users/${userId}/public-profile`,
    method: 'get'
  });
}