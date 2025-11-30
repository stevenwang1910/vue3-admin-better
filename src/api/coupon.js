import request from "@/utils/request";

export function getCouponList(params) {
  return request({
    url: "/api/coupon/list",
    method: "get",
    params,
  });
}

export function deleteCoupon(id) {
  return request({
    url: `/api/coupon/${id}`,
    method: "delete",
  });
}

export function publishCoupon(id) {
  return request({
    url: `/api/coupon/${id}/publish`,
    method: "post",
  });
}

export function updateCoupon(id, data) {
  return request({
    url: `/api/coupon/${id}/update`,
    method: "post",
    data,
  });
}

export function getCouponRecords(id, params) {
  return request({
    url: `/api/coupon/${id}/records`,
    method: "get",
    params,
  });
}