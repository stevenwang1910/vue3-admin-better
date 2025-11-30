import request from '@/utils/request';

export default {
  /**
   * 获取SKU列表
   * @param {Object} params - 查询参数
   * @param {string} params.product_id - 商品ID
   * @param {string} params.keyword - 关键词
   * @param {string} params.status - 状态
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页数量
   * @returns {Promise} - API响应
   */
  getSKUList(params) {
    return request({
      url: '/sku/list',
      method: 'get',
      params
    });
  },

  /**
   * 获取SKU详情
   * @param {string} id - SKU ID
   * @returns {Promise} - API响应
   */
  getSKUDetail(id) {
    return request({
      url: `/sku/${id}`,
      method: 'get'
    });
  },

  /**
   * 创建/更新SKU
   * @param {Object} data - SKU数据
   * @returns {Promise} - API响应
   */
  saveSKU(data) {
    return request({
      url: '/sku/save',
      method: 'post',
      data
    });
  },

  /**
   * 删除SKU
   * @param {string} id - SKU ID
   * @returns {Promise} - API响应
   */
  deleteSKU(id) {
    return request({
      url: `/sku/${id}`,
      method: 'delete'
    });
  },

  /**
   * 切换SKU状态
   * @param {string} id - SKU ID
   * @param {string} status - 新状态
   * @returns {Promise} - API响应
   */
  toggleSKUStatus(id, status) {
    return request({
      url: `/sku/${id}/status`,
      method: 'post',
      data: { status }
    });
  }
};