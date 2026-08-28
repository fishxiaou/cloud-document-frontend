/**
 * excel模板api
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
		url: '/sys/excel-tpl/page',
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
		url: '/sys/excel-tpl/add',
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
		url: `/sys/excel-tpl/detail/${id}`,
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
		url: '/sys/excel-tpl/edit',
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
		url: '/sys/excel-tpl/delete',
		method: 'post',
		params
	})
}

/**
 * 根据编码获取有效的模板文件url
 * 
 * @param {String} code 
 * @returns 
 */
export function getValidTplUrlByCode(code) {
	return request({
		url: `/sys/excel-tpl/get-by-code/${code}`,
		method: 'get'
	})
}