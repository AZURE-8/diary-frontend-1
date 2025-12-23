import request from '../utils/request';

//点赞日记 (POST /api/diaries/{diaryId}/like)
export function likeDiary(diaryId) {
  return request({
    url: `/api/diaries/${diaryId}/like`,
    method: 'post'
  });
}

//取消点赞日记 (POST /api/diaries/{diaryId}/unlike)
export function unlikeDiary(diaryId) {
  return request({
    url: `/api/diaries/${diaryId}/unlike`,
    method: 'post'
  });
}

//获取某篇日记的所有评论 (GET /api/diaries/{diaryId}/comments)
export function getComments(diaryId) {
  return request({
    url: `/api/diaries/${diaryId}/comments`,
    method: 'get'
  });
}

//发表评论 (POST /api/diaries/{diaryId}/comment, RequestBody: { content })
export function addComment(diaryId, content) {
  return request({
    url: `/api/diaries/${diaryId}/comment`,
    method: 'post',
    data: { content } 
  });
}

//删除评论，对应后端的 DELETE /api/diaries/comments/{commentId}
export function deleteComment(commentId) {
  return request({
    url: `/api/diaries/comments/${commentId}`,
    method: 'delete'
  });
}