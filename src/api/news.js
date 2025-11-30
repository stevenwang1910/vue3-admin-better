/**
 * @description 资讯相关接口
 */
import request from "@/utils/request";

/**
 * 获取分类列表
 */
export function getCategories() {
  return request({
    url: "/api/categories",
    method: "get",
  });
}

/**
 * 获取资讯列表
 * @param {Object} params 查询参数
 * @param {number} params.categoryId 分类ID
 * @param {number} params.page 页码
 * @param {number} params.pageSize 每页条数
 */
export function getArticles(params) {
  return request({
    url: "/api/articles",
    method: "get",
    params,
  });
}

/**
 * 获取热门推荐资讯
 * @param {Object} params 查询参数
 * @param {number} params.limit 限制条数
 */
export function getHotArticles(params) {
  return request({
    url: "/api/articles/hot",
    method: "get",
    params,
  });
}

/**
 * 获取资讯详情
 * @param {number} id 资讯ID
 */
export function getArticleDetail(id) {
  return request({
    url: `/api/articles/${id}`,
    method: "get",
  });
}