import request from "@/utils/request";

/**
 * 获取SKU列表
 * @param {Object} params - 查询参数
 * @param {string} params.product_id - 商品ID
 * @param {string} params.keyword - 搜索关键词
 * @param {string} params.status - 状态
 * @param {number} params.page - 页码
 * @param {number} params.size - 每页条数
 */
export function getSkuList(params) {
  return request({
    url: "/api/sku/list",
    method: "get",
    params,
  });
}

/**
 * 获取SKU详情
 * @param {string} id - SKU ID
 */
export function getSkuDetail(id) {
  return request({
    url: `/api/sku/${id}`,
    method: "get",
  });
}

/**
 * 创建/更新SKU
 * @param {Object} data - SKU数据
 */
export function saveSku(data) {
  return request({
    url: "/api/sku/save",
    method: "post",
    data,
  });
}

/**
 * 删除SKU
 * @param {string} id - SKU ID
 */
export function deleteSku(id) {
  return request({
    url: `/api/sku/${id}`,
    method: "delete",
  });
}

/**
 * 切换SKU状态
 * @param {string} id - SKU ID
 * @param {boolean} status - 状态
 */
export function toggleSkuStatus(id, status) {
  return request({
    url: `/api/sku/${id}/status`,
    method: "post",
    data: { status },
  });
}

/**
 * 检查SKU编码是否可用
 * @param {string} code - SKU编码
 * @param {string} excludeId - 排除的ID（编辑时）
 */
export function checkSkuCode(code, excludeId) {
  return request({
    url: "/api/sku/check-code",
    method: "get",
    params: { code, excludeId },
  });
}