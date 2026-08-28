/**
 * 组织api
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
		url: '/sys/ent/page',
		method: 'get',
		params
	})
}

/**
 * 分页
 * 
 * @param {JSON} params
 * @returns 
 */
 export function pageAll(params) {
	return request({
		url: '/sys/ent/page-all',
		method: 'get',
		params
	})
}

/**
 * 新增
 * 
 * @param {JSON} data 
 * @returns 
 */
export function add(data) {
	return request({
		url: '/sys/ent/add',
		method: 'post',
		data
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
		url: '/sys/ent/edit',
		method: 'put',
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
		url: `/sys/ent/detail/${id}`,
		method: 'get'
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
		url: '/sys/ent/delete',
		method: 'post',
		params
	})
}