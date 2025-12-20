// src/api/commentlike.js
import request from '../utils/request';

// --- 点赞/取消点赞 (匹配 CommentLikeController.java) ---
// 1. 点赞日记 (POST /api/diaries/{diaryId}/like)
export function likeDiary(diaryId) {
  return request({
    url: `/api/diaries/${diaryId}/like`,
    method: 'post'
  });
}

// 2. 取消点赞日记 (POST /api/diaries/{diaryId}/unlike)
export function unlikeDiary(diaryId) {
  return request({
    url: `/api/diaries/${diaryId}/unlike`,
    method: 'post'
  });
}

// --- 评论 CRUD (匹配 CommentLikeController.java) ---
// 3. 获取某篇日记的所有评论 (GET /api/diaries/{diaryId}/comments)
export function getComments(diaryId) {
  return request({
    url: `/api/diaries/${diaryId}/comments`,
    method: 'get'
  });
}

// 4. 发表评论 (POST /api/diaries/{diaryId}/comment, RequestBody: { content })
export function addComment(diaryId, content) {
  return request({
    url: `/api/diaries/${diaryId}/comment`,
    method: 'post',
    data: { content } 
  });
}

// 5. 删除评论 (你的后端 Controller 中未提供明确的 DELETE 接口，这里使用一个推测路由)
// ... 保留原有的 import 和其他函数 ...

// [新增/恢复] 删除评论
// 对应后端的 DELETE /api/diaries/comments/{commentId}
export function deleteComment(commentId) {
  return request({
    url: `/api/diaries/comments/${commentId}`,
    method: 'delete'
  });
}