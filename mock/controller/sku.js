const { mock } = require('mockjs');
const Random = require('mockjs').Random;

// Generate fixed mock SKU data
const generateSKUs = () => {
  return {
    list: [
      {
        id: 1,
        skuCode: 'SKU100001',
        skuName: '黑色128G手机',
        productName: '智能手机',
        status: 'enabled',
        price: 2999,
        stock: 100,
        createTime: '2023-01-01 10:00:00',
        specs: [
          {
            groupName: '颜色',
            value: '黑色'
          },
          {
            groupName: '存储',
            value: '128G'
          }
        ]
      },
      {
        id: 2,
        skuCode: 'SKU100002',
        skuName: '白色256G手机',
        productName: '智能手机',
        status: 'enabled',
        price: 3499,
        stock: 50,
        createTime: '2023-01-02 11:00:00',
        specs: [
          {
            groupName: '颜色',
            value: '白色'
          },
          {
            groupName: '存储',
            value: '256G'
          }
        ]
      },
      {
        id: 3,
        skuCode: 'SKU100003',
        skuName: '红色512G手机',
        productName: '智能手机',
        status: 'disabled',
        price: 3999,
        stock: 20,
        createTime: '2023-01-03 12:00:00',
        specs: [
          {
            groupName: '颜色',
            value: '红色'
          },
          {
            groupName: '存储',
            value: '512G'
          }
        ]
      }
    ],
    total: 3
  };
};

// Generate mock SKU detail
const generateSKUDetail = (id) => {
  return mock({
    id,
    skuCode: 'SKU@integer(100000, 999999)',
    skuName: '@ctitle(5, 10)',
    productName: '@ctitle(5, 10)',
    status: '@pick(["enabled", "disabled"])'
  });
};

module.exports = [
  {
    url: '/sku/list',
    type: 'get',
    response(req) {
      const { page, size } = req.query;
      const { list, total } = generateSKUs();
      return {
        code: 200,
        msg: 'success',
        data: {
          list,
          total
        }
      };
    }
  },
  {
    url: '/sku/:id',
    type: 'get',
    response(req) {
      const { id } = req.params;
      return {
        code: 200,
        msg: 'success',
        data: generateSKUDetail(id)
      };
    }
  },
  {
    url: '/sku/save',
    type: 'post',
    response(req) {
      return {
        code: 200,
        msg: 'success',
        data: req.body
      };
    }
  },
  {
    url: '/sku/:id',
    type: 'delete',
    response() {
      return {
        code: 200,
        msg: 'success'
      };
    }
  },
  {
    url: '/sku/:id/status',
    type: 'post',
    response(req) {
      const { id } = req.params;
      const { status } = req.body;
      return {
        code: 200,
        msg: 'success',
        data: {
          id,
          status
        }
      };
    }
  }
];