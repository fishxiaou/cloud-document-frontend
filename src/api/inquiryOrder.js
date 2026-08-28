/**
 * 询价单api
 */
import request from "@/utils/request";

/**
 * 列表
 *
 * @param {JSON} params
 * @returns
 */
export function list(data) {
  return request({
    url: "/biz/qo-order/page-combination3",
    method: "post",
    data,
  });
}

/**
 * 详情
 *
 * @param {JSON} params
 * @returns
 */
 export function detail(id) {
  return request({
    url: `/biz/qo-order/detail/${id}`,
    method: "get"
  });
}

/**
 * 存储对象详情
 *
 * @param {JSON} params
 * @returns
 */
export function storageObjectDetail(id,flag) {
  return request({
    url: `/biz/storage-object/detail/${id}?flag=${flag}`,
    method: "get"
  });
}

/**
 * 批量确认采购单
 *
 * @param {JSON} params
 * @returns
 */
export function confirmBatch(data) {
  return request({
    url: '/biz/qo-order/confirm-batch',
    method: "post",
    data
  });
}