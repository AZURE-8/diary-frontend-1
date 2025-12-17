// src/api/auth.js
import request from '../utils/request';

export function login(data) {
  return request({
    url: '/api/auth/login',
    method: 'post',
    data // { username, password }
  });
}

export function register(data) {
  return request({
    url: '/api/auth/register',
    method: 'post',
    data // { username, password, email }
  });
}

