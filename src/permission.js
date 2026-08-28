import router from './router'
import store from './store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import getPageTitle from '@/utils/get-page-title'
import Cookies from 'js-cookie'
import { Message, MessageBox } from 'element-ui'

const whiteList = ['/login']

NProgress.configure({ showSpinner: false })

let isRoleInit = false;

router.beforeEach(async (to, from, next) => {
	NProgress.start()

	document.title = getPageTitle(to.meta.title)

	handleKeepAlive(to)

	const hasToken = Cookies.get('TOKEN')
	if (hasToken) {
		if (to.path === '/login') {
            const flag = store.state.app.externalParams.path || store.state.app.externalParams.p;
            const params = getParameters(window.location.href);
            flag || params.path || params.p ? (async() => {await store.dispatch('user/resetTokenAndResetTagsView')})() : null;
			next({ path: '/' })
			NProgress.done()
		} else {
			const hasRoles = store.getters.roles && store.getters.roles.length > 0
			console.log("hasRoles",hasRoles)
			console.log("isRoleInit",isRoleInit)
			if (hasRoles || isRoleInit) {
				next()
			} else {
				try {
					// 获取权限信息
					// 注意：角色必须是一个对象数组！ 例如：['admin']或，['developer'，'editor']
					const roles = await store.dispatch('user/selfAuthorities');
					isRoleInit = true;
					// 根据角色生成可访问的路由
					const accessRoutes = await store.dispatch('permission/generateRoutes', roles)
					// 动态添加可访问的路由
					accessRoutes.forEach(item => router.addRoute(item))

					// hack方法，以确保addRoutes是完整的
					// 设置replace：true，因此导航不会留下历史记录
					next({ ...to, replace: true })
				} catch (err) {
					console.log('===== begin: permissionErr ======');
					console.log(err)
					console.log('===== end: permissionErr ======');

					// await store.dispatch('user/resetToken')

					// next(`/login?redirect=${to.path}`)
					Message.error('获取用户权限列表失败, 请稍后再试试!');

					NProgress.done()
				}
			}
		}
	} else {
		isRoleInit = false;
		if (whiteList.includes(to.path)) {
			next()
		}
        // else if (sessionStorage.getItem('LOGIN_STATUS')) {
		// 	// 登录期间token消失才弹出提示
		// 	MessageBox.confirm('登录状态已失效，请重新登录', '系统提示', {
		// 		type: 'warning',
		// 		showClose: false,
		// 		closeOnClickModal: false,
		// 		closeOnPressEscape: false,
		// 		showCancelButton: false
		// 	}).then(() => {
		// 		next(`/login?redirect=${to.path}`)
		// 		NProgress.done()
		// 	})
		// }
         else {
			next(`/login?redirect=${to.path}`)
			NProgress.done()
		}
	}
})

router.afterEach(() => NProgress.done())

/**
 * 递归处理多余的 EmptyLayout : <router-view>，
 * 让需要访问的组件保持在第一层 index : <router-view> 之下
 * @param to
 */
async function handleKeepAlive(to) {
	if (to.matched && to.matched.length > 2) {
		for (let i = 0; i < to.matched.length; i++) {
			const element = to.matched[i]
			if (element.components.default.name === 'EmptyLayout') {
				to.matched.splice(i, 1)
				await handleKeepAlive(to)
			}
			// 如果没有按需加载完成则等待加载
			if (typeof element.components.default === 'function') {
				await element.components.default()
				await handleKeepAlive(to)
			}
		}
	}
}

/**
     * @description 获取URL参数转对象
     * @param {*} URL window.location.href
     * @author wuzhou 2023.06.13
     * @returns {Object}
     */
function getParameters(URL) {
    return URL.includes('?') ? JSON.parse(
      `{"${decodeURI(URL.split("?")[1])
        .replace(/"/g, '\\"')
        .replace(/&/g, '","')
        .replace(/=/g, '":"')}"}`
    ) : {};
  }

