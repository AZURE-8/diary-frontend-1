// src/api/diary.js
import request from '../utils/request';

// 获取“我的日记”列表
export function getMyDiaries() {
  return request({
    url: '/api/diaries/mine',
    method: 'get'
  });
}

// 创建日记 (纯文本)
export function createDiary(data) {
  return request({
    url: '/api/diaries/create',
    method: 'post',
    data // { title, content, visibility, tags: [] }
  });
}

// 创建日记 (带图片) - 需要使用 FormData
export function createDiaryWithImage(formData) {
  return request({
    url: '/api/diaries/createWithImage',
    method: 'post',
    data: formData, // FormData 对象
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

// 删除日记
export function deleteDiary(id) {
  return request({
    url: `/api/diaries/${id}`,
    method: 'delete'
  });
}

// 更新日记
export function updateDiary(id, data) {
  return request({
    url: `/api/diaries/${id}`,
    method: 'put',
    data
  });
}

// 新增：获取日记详情 (匹配 GET /api/diaries/{diaryId}/detail)
export function getDiaryDetail(diaryId) {
    return request({
      url: `/api/diaries/${diaryId}/detail`,
      method: 'get'
    });
  }

// 获取广场日记：确保 keyword 有默认空值
export function getDiscoveryDiaries(keyword = '', page = 0, size = 10) {
  return request({
    url: '/api/diaries/public/search/page',
    method: 'get',
    params: { 
      // 强制转换：如果 keyword 是 null/undefined，则传空字符串
      keyword: keyword || '', 
      page: page, 
      size: size 
    }
  });
}

// 新增：获取“我的日记”分页列表 (对接 GET /api/diaries/mine/page)
export function getMyDiariesPage(page = 0, size = 10) {
  return request({
    url: '/api/diaries/mine/page',
    method: 'get',
    params: {
      page: page,
      size: size,
      sort: 'createdAt,desc' // 默认按创建时间倒序
    }
  });
}

// [新增] 获取某用户的公开日记分页 (支持搜索)
export function getUserPublicDiariesPage(userId, page = 0, size = 10, keyword = '') {
  return request({
    url: `/api/diaries/${userId}/page`,
    method: 'get',
    params: {
      page,
      size,
      sort: 'createdAt,desc',
      keyword // 传递搜索词
    }
  });
}