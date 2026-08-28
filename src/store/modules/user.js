import Crypto from '@/utils/crypto'
import Cookies from 'js-cookie'
import { resetRouter } from '@/router'
import { login, logout, checkRole} from '@/api/auth'
import { selfAuthorities } from '@/api/auth'
import { cookiesTime } from '@/settings'

const state = {
	token: Cookies.get('TOKEN'),
	roles: [],
	userRole: Cookies.get('USERROLE')
}

const mutations = {
	SET_TOKEN: (state, token) => {
		state.token = token
	},
	SET_AUTHORITIES: (state, roles) => {
		state.roles = roles
	},
	SET_USERROLE: (state, userRole) => {
		state.userRole = userRole
	}
}

const actions = {
	// 登录
	login({ commit }, userInfo) {
		return new Promise((resolve, reject) => {
			userInfo.loading = false
			login(userInfo).then(async res => {
				commit('SET_TOKEN', res.access_token);
				
				Cookies.remove('TOKEN')		// 确保token已经没有了
				if (location.protocol == 'https:') {
					Cookies.set('TOKEN', res.access_token, {
						expires: new Date(new Date().getTime() + (res.expires_in - 300) * 1000) ,
						sameSite: 'none', secure: true
					})

					Cookies.set('USER_INFO', res.additionalInfo, { expires: cookiesTime, sameSite: 'none', secure: true });
				} else {
					Cookies.set('TOKEN', res.access_token, {
						expires: new Date(new Date().getTime() + (res.expires_in - 300) * 1000)
					})

					Cookies.set('USER_INFO', res.additionalInfo, { expires: cookiesTime });
				}
				/**
				 * @description 获取用户角色
				 * return 0：超级管理员 1：大区经理 2：办事处经理 3：销售支持部 4：经销商 5：业务员
				 */
				// let result = await checkRole();
				// commit('SET_USERROLE', result);
				// Cookies.remove('USERROLE')
				// Cookies.set('USERROLE', result)

				resolve();	

			}).catch(error => {
				reject(error)
			})
		})
	},

	// 获取权限信息
	selfAuthorities({ commit }) {
		return new Promise((resolve, reject) => {
			selfAuthorities().then(res => {
				if (!res) reject('验证失败，请重新登录！')

				const roles = res;

				commit('SET_AUTHORITIES', roles)

				resolve(roles)
			}).catch(error => {
				reject(error)
			})
		})
	},

	// 退出登录
	logout({ commit, state, dispatch }) {
		return new Promise((resolve, reject) => {
			logout({ loading: false }).then(async () => {
				await dispatch('resetToken')

				resetRouter()	// 重置路由

				// 重置访问的视图和缓存的视图
				// 参考 https://github.com/PanJiaChen/vue-element-admin/issues/2485
				dispatch('tagsView/delAllViews', null, { root: true })

				resolve()
			}).catch(error => {
				reject(error)
			})
		})
	},

	// 重置信息
	resetToken({ commit }) {
		return new Promise(resolve => {
			commit('SET_TOKEN', '')
			commit('SET_AUTHORITIES', [])

			Cookies.remove('TOKEN')
			Cookies.remove('USER_INFO')
			Cookies.remove('ENT_CODE')

			resolve()
		})
	},
	// 重置信息token及标签栏
	resetTokenAndResetTagsView({ commit, state, dispatch }) {
		return new Promise(resolve => {
			commit('SET_TOKEN', '')
			commit('SET_AUTHORITIES', [])
			Cookies.remove('TOKEN')
			Cookies.remove('USER_INFO')
			Cookies.remove('ENT_CODE')

			dispatch('tagsView/delAllViews', null, { root: true })

			resolve()
		})
	},

}

export default {
	namespaced: true,
	state,
	mutations,
	actions
}
