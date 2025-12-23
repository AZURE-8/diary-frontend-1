import request from '../utils/request';

// 获取当前登录用户的信息
export function getMyInfo() {
  return request({
    url: '/api/users/me', 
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

//上传头像接口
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

//获取他人公开资料
export function getUserPublicProfile(userId) {
  return request({
    url: `/api/users/${userId}/public-profile`,
    method: 'get'
  });
}

//获取用户留言板
export function getUserMessages(userId) {
  return request.get(`/api/guestbook/${userId}`);
}

//发布留言
export function postUserMessage(userId, content) {
  return request.post(`/api/guestbook/${userId}`, { content });
}

//删除留言
export function deleteUserMessage(messageId) {
  return request.delete(`/api/guestbook/${messageId}`);
}