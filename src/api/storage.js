/**
 * 存储管理api
 */
import request from '@/utils/request'

/**
 * 目录列表
 * 
 * @param {*} data 
 * @returns 
 */
export function directoryList (data) {
    return request({
		url: '/biz/storage-directory/list',
		method: 'post',
		data
	})
}

/**
 * 文件列表(目录、文件组合)
 * 
 * @param {*} params 
 * @returns 
 */
export function storageCombinationPage(params) {
    return request({
		url: '/biz/storage-combination/page',
		method: 'get',
		params
	})
}

/**
 * 文件列表(目录、文件组合)
 * 
 * @param {*} data 
 * @returns 
 */
export function rename(data) {
    return request({
		url: '/biz/storage-combination/rename',
		method: 'post',
		data
	})
}

/**
 * 批量删除文件、目录
 * 
 * @param {*} data 
 * @returns 
 */
export function deleteBatch(data) {
    return request({
		url: '/biz/storage-combination/delete-batch',
		method: 'post',
		data
	})
}

export function directoryAdd(data) {
    return request({
		url: '/biz/storage-directory/add',
		method: 'post',
		data
	})
}

export function directoryEdit(data) {
    return request({
		url: '/biz/storage-directory/edit',
		method: 'put',
		data
	})
}

export function objectAdd(data) {
    return request({
		url: '/biz/storage-object/add',
		method: 'post',
		data
	})
}

export function objectEdit(data) {
    return request({
		url: '/biz/storage-object/edit',
		method: 'put',
		data
	})
}

// 根据id查看-预览存储对象
export function preview(id) {
    return request({
		url: `/biz/storage-object/preview/${id}`,
		method: 'get'
	})
}

// 根据id检查存储对象状态(是否已下载)
export function checkDownload(id) {
    return request({
		url: `/biz/storage-object/check-download/${id}`,
		method: 'get'
	})
}

// 根据id下载存储对象
export function download(id) {
    return request({
		url: `/biz/storage-object/download/${id}`,
		method: 'get'
	})
}

export function storageObjectComplexCombination(data) {
    return request({
      url: '/biz/storage-object-complex-combination/query',
      method: 'post',
      data: data
    })
  }