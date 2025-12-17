// src/api/exchange.js
import request from '../utils/request';

// 1. 发起日记交换请求 (POST /api/diaries/exchange)
export function requestExchange(targetUserId, requesterDiaryId) {
  return request({
    url: '/api/diaries/exchange',
    method: 'post',
    data: { targetUserId, requesterDiaryId } // ExchangeController.ExchangeRequest
  });
}

// 2. 接受日记交换请求 (POST /api/diaries/exchange/{exchangeId}/accept)
export function acceptExchange(exchangeId, targetDiaryId) {
  return request({
    url: `/api/diaries/exchange/${exchangeId}/accept`,
    method: 'post',
    data: { targetDiaryId } // ExchangeController.AcceptRequest
  });
}

// 3. 拒绝日记交换请求 (POST /api/diaries/exchange/{exchangeId}/reject)
export function rejectExchange(exchangeId) {
  return request({
    url: `/api/diaries/exchange/${exchangeId}/reject`,
    method: 'post'
  });
}

// 4. 获取交换历史 (GET /api/diaries/exchange/history)
export function getExchangeHistory() {
  return request({
    url: '/api/diaries/exchange/history',
    method: 'get'
  });
}