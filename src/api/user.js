import request from '@/utils/request'

/**
 * 分页
 * 
 * @param {JSON} params
 * @returns 
 */
export function page(params) {
	return request({
		url: '/sys/user/page',
		method: 'get',
		params
	})
}

/**
 * 
 * @param {JSON} data 
 * @returns 
 */
export function add(data) {
	return request({
		url: '/sys/user/add',
		method: 'post',
		data
	})
}

/**
 * 详情
 * 
 * @param {long} id 
 * @returns 
 */
 export function detail(id) {
	return request({
		url: `/sys/user/detail/${id}`,
		method: 'get'
	})
}

/**
 * 编辑
 * 
 * @param {JSON} data 
 * @returns 
 */
export function edit(data) {
	return request({
		url: '/sys/user/edit',
		method: 'put',
		data
	})
}

/**
 * 删除
 * 
 * @param {JSON} params {ids: [1,2,3]}
 * @returns 
 */
 export function remove(params) {
	return request({
		url: '/sys/user/delete',
		method: 'post',
		params
    })
}

/**
 * 密码修改
 * 
 * @param {JSON} data 
 * @returns 
 */
export function updatePwd(data) {
    return request({
        url: '/sys/user/current/update-password',
        method: 'put',
        data
    })
}

/**
 * 启用状态更新
 * 
 * @param {JSON} data 
 * @returns 
 */
 export function updateEnableStatus(id, enabled) {
    return request({
        url: `/sys/user/update-enable-status/${id}`,
        method: 'put',
        params: {enabled: enabled}
    })
}
