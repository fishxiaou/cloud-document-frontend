import request from "@/utils/request";

/**
 * 列表
 *
 * @param {JSON} data
 * @returns
 */
export function page(data) {
  return request({
    url: "/biz/sample-apply-order/page-combination3",
    method: "post",
    data,
  });
}