import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import Layout from '../layout/Layout.vue'; 
import OtherUserProfile from '../views/OtherUserProfile.vue';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  
  // 主布局：包含侧边栏和顶部导航
  {
    path: '/app',
    name: 'Layout',
    component: Layout,
    redirect: '/app/home', // 登录后默认进入我的日记
    children: [
      { 
        path: 'home', 
        name: 'MyDiaries', 
        component: () => import('../views/Home.vue'),
        meta: { title: '我的日记' }
      },
      { 
        path: 'discovery', 
        name: 'Discovery', 
        component: () => import('../views/Discovery.vue'),
        meta: { title: '发现广场' }
      },
      { 
        path: 'treehole', 
        name: 'TreeHole', 
        component: () => import('../views/TreeHole.vue'),
        meta: { title: '树洞' }
      },
      { 
        path: 'profile', 
        name: 'Profile', 
        component: () => import('../views/Profile.vue'),
        meta: { title: '个人中心' }
      },
      //日记详情路由
      {
        path: 'diary/:id', 
        name: 'DiaryDetail',
        component: () => import('../views/DiaryDetail.vue'),
        meta: { title: '日记详情' }
      },
      {
        path: 'u/:userId',
        name: 'OtherUserProfile',
        component: OtherUserProfile,
        meta: { title: '用户主页' }
      },
      { 
        path: 'inbox', 
        name: 'Inbox', 
        component: () => import('../views/Inbox.vue'),
        meta: { title: '消息中心' }
      }
      
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 全局前置守卫：检查登录状态
router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} | Diary Space`; 
  } else {
    document.title = 'Diary Space';
  }
  const token = localStorage.getItem('token');
  // 检查是否需要认证 (任何非 login/register 的路由)
  const requiresAuth = to.matched.some(record => record.path.startsWith('/app')); 

  if (requiresAuth && !token) {
    // 如果需要认证但没有 token，强制跳转到登录页
    next('/login');
  } else if ((to.path === '/login' || to.path === '/register') && token) {
    // 如果已登录，阻止访问登录/注册页
    next('/app/home');
  } else {
    next();
  }
});

export default router;