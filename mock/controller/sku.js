const Mock = require("mockjs");
const { handleRandomImage } = require("../utils");

// SKU数据存储
let skuData = Mock.mock({
  "data|50-80": [
    {
      "id|+1": 1,
      "skuCode|1-10000": 1,
      "skuName": "@ctitle(5, 15)",
      "productName": "@ctitle(8, 20)",
      "productId|1-100": 1,
      "status|1": [1, 0], // 1:启用, 0:停用
      "price|10-9999.99": 1,
      "stock|0-1000": 1,
      "sort|1-100": 1,
      "remark": "@cparagraph(1, 3)",
      "specifications|1-3": [
        {
          "groupName": "@ctitle(2, 4)",
          "groupValue": "@ctitle(1, 3)",
        },
      ],
      "mainImage": handleRandomImage(200, 200),
      "images|0-3": [handleRandomImage(400, 400)],
      "createTime": "@datetime",
      "updateTime": "@datetime",
    },
  ],
}).data;

// 商品数据
const productData = Mock.mock({
  "data|20": [
    {
      "id|+1": 1,
      "name": "@ctitle(8, 20)",
      "description": "@cparagraph(1, 2)",
    },
  ],
}).data;

// 获取SKU列表
const getSkuList = {
  url: "/api/sku/list",
  type: "get",
  response: (config) => {
    const { product_id, keyword, status, page = 1, size = 10 } = config.query;
    
    let filteredData = [...skuData];
    
    // 商品ID筛选
    if (product_id) {
      filteredData = filteredData.filter(item => item.productId == product_id);
    }
    
    // 关键词搜索（SKU名称、SKU编码、商品名称）
    if (keyword) {
      filteredData = filteredData.filter(item => 
        item.skuName.includes(keyword) || 
        item.skuCode.toString().includes(keyword) ||
        item.productName.includes(keyword)
      );
    }
    
    // 状态筛选
    if (status !== undefined && status !== '') {
      filteredData = filteredData.filter(item => item.status == status);
    }
    
    // 分页
    const total = filteredData.length;
    const start = (page - 1) * size;
    const end = start + parseInt(size);
    const list = filteredData.slice(start, end);
    
    return {
      code: 200,
      message: "success",
      data: {
        list,
        total,
        page: parseInt(page),
        size: parseInt(size),
      },
    };
  },
};

// 获取SKU详情
const getSkuDetail = {
  url: "/api/sku/:id",
  type: "get",
  response: (config) => {
    const { id } = config.query;
    const sku = skuData.find(item => item.id == id);
    
    if (!sku) {
      return {
        code: 404,
        message: "SKU不存在",
      };
    }
    
    return {
      code: 200,
      message: "success",
      data: sku,
    };
  },
};

// 创建/更新SKU
const saveSku = {
  url: "/api/sku/save",
  type: "post",
  response: (config) => {
    const data = config.body;
    
    // 验证SKU编码唯一性
    const existingSku = skuData.find(item => 
      item.skuCode == data.skuCode && item.id != data.id
    );
    
    if (existingSku) {
      return {
        code: 400,
        message: "SKU编码已存在",
      };
    }
    
    // 验证规格数据
    if (!data.specifications || data.specifications.length === 0) {
      return {
        code: 400,
        message: "请至少添加一个规格组",
      };
    }
    
    // 验证SKU组合
    if (!data.skuCombinations || data.skuCombinations.length === 0) {
      return {
        code: 400,
        message: "请生成SKU组合",
      };
    }
    
    // 验证每个SKU组合的价格和库存
    for (const combination of data.skuCombinations) {
      if (!combination.price || combination.price <= 0) {
        return {
          code: 400,
          message: "所有SKU组合的价格必须大于0",
        };
      }
      if (combination.stock === undefined || combination.stock < 0) {
        return {
          code: 400,
          message: "所有SKU组合的库存不能为负数",
        };
      }
    }
    
    if (data.id) {
      // 更新
      const index = skuData.findIndex(item => item.id == data.id);
      if (index !== -1) {
        skuData[index] = { ...skuData[index], ...data, updateTime: new Date() };
      }
    } else {
      // 创建
      const newSku = {
        ...data,
        id: Math.max(...skuData.map(item => item.id)) + 1,
        createTime: new Date(),
        updateTime: new Date(),
      };
      skuData.unshift(newSku);
    }
    
    return {
      code: 200,
      message: "success",
    };
  },
};

// 删除SKU
const deleteSku = {
  url: "/api/sku/:id",
  type: "delete",
  response: (config) => {
    const { id } = config.query;
    const index = skuData.findIndex(item => item.id == id);
    
    if (index === -1) {
      return {
        code: 404,
        message: "SKU不存在",
      };
    }
    
    // 模拟检查是否有订单关联
    const hasOrders = Math.random() > 0.8; // 20%概率有关联订单
    if (hasOrders) {
      return {
        code: 400,
        message: "该SKU存在关联订单，无法删除",
      };
    }
    
    skuData.splice(index, 1);
    
    return {
      code: 200,
      message: "success",
    };
  },
};

// 切换SKU状态
const toggleSkuStatus = {
  url: "/api/sku/:id/status",
  type: "post",
  response: (config) => {
    const { id } = config.query;
    const { status } = config.body;
    const sku = skuData.find(item => item.id == id);
    
    if (!sku) {
      return {
        code: 404,
        message: "SKU不存在",
      };
    }
    
    sku.status = status;
    sku.updateTime = new Date();
    
    return {
      code: 200,
      message: "success",
    };
  },
};

// 检查SKU编码
const checkSkuCode = {
  url: "/api/sku/check-code",
  type: "get",
  response: (config) => {
    const { code, excludeId } = config.query;
    const exists = skuData.some(item => 
      item.skuCode == code && item.id != excludeId
    );
    
    return {
      code: 200,
      message: "success",
      data: {
        available: !exists,
      },
    };
  },
};

// 获取商品列表（用于下拉选择）
const getProductList = {
  url: "/api/product/list",
  type: "get",
  response: () => {
    return {
      code: 200,
      message: "success",
      data: productData,
    };
  },
};

module.exports = [
  getSkuList,
  getSkuDetail,
  saveSku,
  deleteSku,
  toggleSkuStatus,
  checkSkuCode,
  getProductList,
];