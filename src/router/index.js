import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout';

/* Router Modules */
import basicRouter from './modules/basic';
import userRouter from './modules/user';
import purchaseOrderRouter from './modules/purchaseOrder';
import inquiryOrderRouter from './modules/inquiryOrder';
import gnDocBillRouter from './modules/gn-doc-bill';
import shtOrderRouter from './modules/sht-order';

import fileRouter from './modules/file';
 

/**
 * Note: 子菜单仅在路由children.length> = 1时出现
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   如果设置为true，则项目不会显示在边栏中（默认为false）
 * alwaysShow: true               如果设置为true，将始终显示根菜单
 *                                如果未设置alwaysShow，则当项具有多个子路线时，
 *                                它将变为嵌套模式，否则不显示根菜单
 * redirect: noRedirect           如果设置noRedirect，则不会在标签视图中重定向*
 * name:'router-name'             该名称由<keep-alive>使用（必须设置！！！）
 * meta : {
    roles: ['admin','editor']    控制页面角色（您可以设置多个角色）
    title: 'title'               名称显示在侧边栏和标签视图中（推荐设置）
    icon: 'svg-name'/'el-icon-x' 侧栏中的图标显示
    noCache: true                如果设置为true，将不缓存页面（默认为false）
    affix: true                  如果设置为true，则标签将固定在tagView中
    activeMenu: '/example/list'  如果设置了路径，则侧边栏将突出显示您设置的路径
  }
 */

/**
 * constantRoutes
 * 没有权限要求的基本页面
 * 可以访问所有角色
 */
export const constantRoutes = [{
  path: '/login',
  component: () => import('@/views/login'),
  hidden: true,
  meta: {
    noCache: true
  }
},
{
  path: '/404',
  component: () => import('@/views/error-page/404'),
  hidden: true,
  meta: {
    noCache: true
  }
},
{
    path: '/files',
    component: () => import("@/views/basic/file/fileList/index"),
    hidden: true,
    meta: {
      noCache: true
    }
},
{
    path: '/file-view',
    component: () => import("@/views/basic/file/fileEdit/index"),
    hidden: true,
    meta: {
      noCache: true
    }
},
{
    path: '/XXfile',
    name: 'XXFileList',
    component: () => import("@/views/basic/XXfile/index"),
    hidden: true,
    meta: {
      noCache: true
    }
},
{
    path: '/purchaseOrderList',
    name: 'purchaseOrderList',
    component: () => import("@/views/purchase/purchaseOrder/list"),
    hidden: true,
    meta: {
      noCache: true
    }
},
{
    path: '/purchaseOrderEdit',
    name: 'purchaseOrderEdit',
    component: () => import("@/views/basic/file/fileEdit/index"),
    hidden: true,
    meta: {
      noCache: true
    }
},
/* {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true,
    meta: {
        noCache: true
    },
  }, */
{
  path: '/',
  component: Layout,
  redirect: '/index',
  children: [{
    path: 'index',
    component: () => import('@/views/dashboard/index'),
    name: 'Index',
    meta: {
      title: '首页',
      icon: 'component',
      affix: true
    }
  }]
}
]

/**
 * asyncRoutes
 * 需要根据用户角色动态加载的路由
 */
export const asyncRoutes = [{
  path: '/ent',
  component: Layout,
  name: 'Ent',
  meta: {
    title: '组织管理',
    icon: 'ico_enterprise',
    roles: ['ent:query:all', 'ent:query:list', 'ent:change:add-edit', 'ent:change:delete']
  },
  children: [/*{
    path: 'entAll',
    component: () => import('@/views/ent/all'),
    name: 'EntAll',
    meta: {
      title: '全部组织',
      icon: 'icon_qiyexinxi',
      roles: ['ent:query:all', 'ent:change:add-edit']
    }
  },*/
  {
    path: 'entSelf',
    component: () => import('@/views/ent/self'),
    name: 'EntSelf',
    meta: {
      title: '我的组织',
      icon: 'icon_wodqiye',
      roles: ['ent:query:list']
    }
  }
  ]
},
  basicRouter,
  userRouter,
  purchaseOrderRouter,
  inquiryOrderRouter,
  shtOrderRouter,
  // gnDocBillRouter,
  fileRouter,

// 404页必须放在最后 !!!
{
  path: '*',
  redirect: '/404',
  hidden: true
}
]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({
    y: 0
  }),
  routes: constantRoutes
})

const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // 重置路由
}

router.addSelfRoutes = function (params) {
  Router.matcher = new Router().matcher
  Router.addRoutes(params)
}

export default router
