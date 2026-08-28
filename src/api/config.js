/**
 * 系统参数配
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
		url: '/sys/config/page',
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
		url: '/sys/config/add',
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
		url: '/sys/config/edit',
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
		url: `/sys/config/detail/${id}`,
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
		url: '/sys/config/delete',
		method: 'delete',
		params
	})
}