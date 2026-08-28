/**
 * 行政区域api
 */
import request from '@/utils/request'

/**
 * 列表
 * 
 * @param {JSON} params
 * @returns 
 */
export function list(params) {
	return request({
		url: '/sys/area/list',
		method: 'get',
		params
	})
}