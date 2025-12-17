// src/api/user.js
import request from '../utils/request';

// 获取当前登录用户的信息（含经验值和等级）
export function getMyInfo() {
  return request({
    url: '/users/me',
    method: 'get'
  });
}

// 获取指定用户的成就列表
export function getUserAchievements(userId) {
  return request({
    url: `/users/${userId}/achievements`,
    method: 'get'
  });
}