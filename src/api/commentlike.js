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
export function deleteComment(commentId) {
    // 警告：CommentLikeController.java 中没有明确的 DELETE 接口。
    // 为了实现需求，我们假设后端有一个 DELETE /api/comments/{commentId} 接口。
    // 如果运行时报错 404/405，你需要根据后端实际的删除接口进行修改。
    return request({
        url: `/api/comments/${commentId}`, 
        method: 'delete' 
    });
}