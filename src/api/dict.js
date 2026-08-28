/**
 * 系统字典api
 */
import request from '@/utils/request'

/**
 * 分页
 * 
 * @param {JSON} params
 * @returns 
 */
export function page(params) {
	return request({
		url: '/sys/dict/page',
		method: 'get',
		params
	})
}

/**
 * 列表
 * 
 * @param {JSON} params
 * @returns 
 */
export function list(params) {
	return request({
		url: '/sys/dict/list',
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
		url: '/sys/dict/add',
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
		url: `/sys/dict/detail/${id}`,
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
		url: '/sys/dict/edit',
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
		url: '/sys/dict/delete',
		method: 'delete',
		params
	})
}