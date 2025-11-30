module.exports = [
  {
    url: "/api/coupon/list",
    type: "get",
    response(config) {
      const { name = "", page = 1, size = 10 } = config.query;
      
      const mockData = [
        {
          id: 1,
          name: "新用户专享优惠券",
          type: "满减券",
          discountContent: "满100减20",
          thresholdAmount: 100,
          maxDiscount: 20,
          totalCount: 1000,
          usedCount: 356,
          startTime: "2024-01-01 00:00:00",
          endTime: "2024-12-31 23:59:59",
          status: "启用",
          createTime: "2024-01-01 10:00:00"
        },
        {
          id: 2,
          name: "春节特惠折扣券",
          type: "折扣券",
          discountContent: "8折",
          thresholdAmount: 0,
          maxDiscount: 50,
          totalCount: 500,
          usedCount: 128,
          startTime: "2024-02-01 00:00:00",
          endTime: "2024-02-29 23:59:59",
          status: "已过期",
          createTime: "2024-01-15 14:30:00"
        },
        {
          id: 3,
          name: "无门槛现金券",
          type: "无门槛券",
          discountContent: "立减10元",
          thresholdAmount: 0,
          maxDiscount: 10,
          totalCount: 2000,
          usedCount: 892,
          startTime: "2024-03-01 00:00:00",
          endTime: "2024-06-30 23:59:59",
          status: "启用",
          createTime: "2024-02-20 09:15:00"
        },
        {
          id: 4,
          name: "会员专属优惠券",
          type: "满减券",
          discountContent: "满300减50",
          thresholdAmount: 300,
          maxDiscount: 50,
          totalCount: 300,
          usedCount: 45,
          startTime: "2024-03-15 00:00:00",
          endTime: "2024-09-15 23:59:59",
          status: "停用",
          createTime: "2024-03-10 16:20:00"
        },
        {
          id: 5,
          name: "618大促优惠券",
          type: "满减券",
          discountContent: "满500减100",
          thresholdAmount: 500,
          maxDiscount: 100,
          totalCount: 800,
          usedCount: 234,
          startTime: "2024-06-01 00:00:00",
          endTime: "2024-06-18 23:59:59",
          status: "启用",
          createTime: "2024-05-20 11:00:00"
        },
        {
          id: 6,
          name: "双11预热优惠券",
          type: "折扣券",
          discountContent: "7.5折",
          thresholdAmount: 200,
          maxDiscount: 80,
          totalCount: 1500,
          usedCount: 567,
          startTime: "2024-10-20 00:00:00",
          endTime: "2024-11-10 23:59:59",
          status: "启用",
          createTime: "2024-10-15 13:45:00"
        },
        {
          id: 7,
          name: "新人注册礼包券",
          type: "无门槛券",
          discountContent: "立减15元",
          thresholdAmount: 0,
          maxDiscount: 15,
          totalCount: 5000,
          usedCount: 1234,
          startTime: "2024-01-01 00:00:00",
          endTime: "2024-12-31 23:59:59",
          status: "启用",
          createTime: "2024-01-01 08:00:00"
        },
        {
          id: 8,
          name: "周末特惠券",
          type: "满减券",
          discountContent: "满200减30",
          thresholdAmount: 200,
          maxDiscount: 30,
          totalCount: 600,
          usedCount: 189,
          startTime: "2024-04-01 00:00:00",
          endTime: "2024-04-30 23:59:59",
          status: "已过期",
          createTime: "2024-03-25 10:30:00"
        }
      ];

      let filteredData = mockData;
      if (name) {
        filteredData = mockData.filter(item => 
          item.name.toLowerCase().includes(name.toLowerCase())
        );
      }

      const startIndex = (page - 1) * size;
      const endIndex = startIndex + parseInt(size);
      const paginatedData = filteredData.slice(startIndex, endIndex);

      return {
        code: 200,
        msg: "success",
        data: {
          list: paginatedData,
          total: filteredData.length,
          page: parseInt(page),
          size: parseInt(size)
        }
      };
    }
  },
  {
    url: "/api/coupon/:id",
    type: "delete",
    response(config) {
      const { id } = config.query;
      return {
        code: 200,
        msg: "删除成功",
        data: { id }
      };
    }
  },
  {
    url: "/api/coupon/:id/publish",
    type: "post",
    response(config) {
      const { id } = config.query;
      return {
        code: 200,
        msg: "发布成功",
        data: { id }
      };
    }
  },
  {
    url: "/api/coupon/:id/update",
    type: "post",
    response(config) {
      const { id } = config.query;
      return {
        code: 200,
        msg: "更新成功",
        data: { id }
      };
    }
  },
  {
    url: "/api/coupon/:id/records",
    type: "get",
    response(req, res) {
      // 获取路由参数
      const id = req.params.id;
      // 获取查询参数
      const { page = 1, size = 10 } = req.query;
      
      console.log(`获取优惠券${id}的领取记录，页码：${page}，每页条数：${size}`);
      
      // 生成更多测试数据
      const mockRecords = [];
      const totalRecords = 25; // 总共25条记录
      
      for (let i = 1; i <= totalRecords; i++) {
        const isUsed = i % 3 === 0; // 每3条记录中有1条已使用
        mockRecords.push({
          id: i,
          couponId: id,
          userName: `用户${String(13800000000 + i).slice(0, 3)}****${String(13800000000 + i).slice(-4)}`,
          receiveTime: `2024-03-${String(i).padStart(2, '0')} ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
          useTime: isUsed ? `2024-03-${String(i + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}` : null,
          orderNo: isUsed ? `ORD202403${String(Math.floor(Math.random() * 900) + 100).padStart(4, '0')}` : null,
          status: isUsed ? "已使用" : "未使用"
        });
      }
      
      // 分页处理
      const startIndex = (page - 1) * size;
      const endIndex = startIndex + parseInt(size);
      const paginatedData = mockRecords.slice(startIndex, endIndex);
      
      console.log(`返回数据：第${page}页，共${Math.ceil(totalRecords / size)}页，本页${paginatedData.length}条`);
      
      return {
        code: 200,
        msg: "success",
        data: {
          list: paginatedData,
          total: totalRecords,
          page: parseInt(page),
          size: parseInt(size)
        }
      };
    }
  }
];