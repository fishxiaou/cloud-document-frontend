/**
 * 认证api
 */
import request from '@/utils/request'

/**
 * 登录提交
 * 
 * @param {Object}} data 
 * @returns 
 */
export function login(data) {
	return request({
		url: '/auth/v2/login/body-submit',
		method: 'post',
		data
	})
}

/**
 * 登出
 * 
 * @param {*} data 
 * @returns 
 */
export function logout(params) {
	return request({
		url: '/auth/logout',
		method: 'get',
        params
	})
}

/**
 * 用户权限
 * 
 * @returns ['a', 'b',...]
 */
export function selfAuthorities() {
	return request({
		url: '/sys/api-scope/self-authorities',
		method: 'get',
        data: {
            loading: false
        }
	})
}

/**
 * 用户角色
 * 
 */
 export function checkRole() {
	return request({
		url: '/sys/open-api/org-search/check-role',
		method: 'get',
	})
}

