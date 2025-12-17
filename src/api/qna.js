// src/api/qna.js
import request from '../utils/request';

// 获取所有问题列表 (对应 QuestionsController)
export function getQuestions() {
  return request({
    url: '/api/questions',
    method: 'get'
  });
}

// 发布问题 (对应 QuestionsController.AskRequest)
export function askQuestion(content, anonymous = true) {
  return request({
    url: '/api/questions/ask',
    method: 'post',
    data: { content, anonymous }
  });
}

// 获取某个问题的回答列表 (对应 AnswersController)
export function getAnswers(questionId) {
  return request({
    url: `/api/answers/byQuestion/${questionId}`,
    method: 'get'
  });
}

// 回答问题 (对应 AnswersController.AnswerRequest)
export function submitAnswer(questionId, content, anonymous = true) {
  return request({
    url: '/api/answers/answer',
    method: 'post',
    data: { questionId, content, anonymous }
  });
}