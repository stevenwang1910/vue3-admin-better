/**
 * @description 资讯相关模拟数据
 */

// 模拟分类数据
const categories = [
  { id: 1, name: '时政', description: '国内外时事政治新闻', icon: 'el-icon-news' },
  { id: 2, name: '财经', description: '经济财经新闻资讯', icon: 'el-icon-money' },
  { id: 3, name: '文旅', description: '文化旅游相关资讯', icon: 'el-icon-location' },
  { id: 4, name: '汽车', description: '汽车行业最新动态', icon: 'el-icon-truck' },
  { id: 5, name: '体育', description: '体育赛事和健身资讯', icon: 'el-icon-basketball' },
  { id: 6, name: '科技', description: '科技创新前沿资讯', icon: 'el-icon-cpu' },
  { id: 7, name: '教育', description: '教育培训相关资讯', icon: 'el-icon-reading' },
  { id: 8, name: '健康', description: '健康养生医疗资讯', icon: 'el-icon-first-aid-kit' }
];

// 模拟资讯数据
const articles = [
  {
    id: 1,
    title: '2024年经济发展新趋势：数字化转型成为核心驱动力',
    summary: '随着全球经济逐步复苏，数字化转型已成为推动经济发展的核心动力。各行业正在加速拥抱新技术，推动产业升级...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/4CAF50/white?text=经济',
    categoryId: 2,
    categoryName: '财经',
    publishTime: '2024-01-15T10:30:00Z',
    viewCount: 15234,
    author: '财经评论员'
  },
  {
    id: 2,
    title: '春季旅游热潮来袭：国内热门目的地预订量激增',
    summary: '随着春季到来，国内旅游市场迎来预订高峰。各地景区推出特色活动，吸引游客前来体验春日美景...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/2196F3/white?text=旅游',
    categoryId: 3,
    categoryName: '文旅',
    publishTime: '2024-01-15T09:15:00Z',
    viewCount: 8921,
    author: '旅游记者'
  },
  {
    id: 3,
    title: '新能源汽车销量创新高：政策推动与市场认可双重驱动',
    summary: '最新数据显示，新能源汽车销量持续攀升，创历史新高。政策支持与消费者环保意识提升共同推动行业发展...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/FF9800/white?text=汽车',
    categoryId: 4,
    categoryName: '汽车',
    publishTime: '2024-01-15T08:45:00Z',
    viewCount: 12567,
    author: '汽车专家'
  },
  {
    id: 4,
    title: '亚洲杯足球赛激战正酣：东道主表现令人瞩目',
    summary: '2024年亚洲杯足球赛正在火热进行中，东道主球队展现出强劲实力，多场比赛精彩纷呈...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/4CAF50/white?text=体育',
    categoryId: 5,
    categoryName: '体育',
    publishTime: '2024-01-15T07:30:00Z',
    viewCount: 18765,
    author: '体育记者'
  },
  {
    id: 5,
    title: '人工智能技术在医疗领域取得重大突破',
    summary: '最新研究表明，AI技术在疾病诊断和治疗方案制定方面取得显著进展，为未来医疗发展开辟新路径...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/9C27B0/white?text=科技',
    categoryId: 6,
    categoryName: '科技',
    publishTime: '2024-01-15T06:20:00Z',
    viewCount: 9876,
    author: '科技编辑'
  },
  {
    id: 6,
    title: '教育改革新政策：素质教育全面推进',
    summary: '教育部发布最新政策，全面推进素质教育改革，注重学生综合能力培养，推动教育公平发展...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/00BCD4/white?text=教育',
    categoryId: 7,
    categoryName: '教育',
    publishTime: '2024-01-15T05:10:00Z',
    viewCount: 7654,
    author: '教育记者'
  },
  {
    id: 7,
    title: '健康中国行动：全民健身热潮持续升温',
    summary: '随着健康中国战略的深入实施，全民健身意识不断增强，各类健身活动蓬勃开展...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/E91E63/white?text=健康',
    categoryId: 8,
    categoryName: '健康',
    publishTime: '2024-01-15T04:00:00Z',
    viewCount: 11234,
    author: '健康编辑'
  },
  {
    id: 8,
    title: '国际合作新进展：多边贸易体系迎来新机遇',
    summary: '在全球经济一体化背景下，各国加强合作，多边贸易体系面临新的发展机遇...',
    content: '详细内容...',
    image: 'https://via.placeholder.com/300x200/3F51B5/white?text=时政',
    categoryId: 1,
    categoryName: '时政',
    publishTime: '2024-01-15T03:30:00Z',
    viewCount: 14321,
    author: '时事评论员'
  }
];

// 模拟热门推荐数据
const hotArticles = [
  { id: 4, title: '亚洲杯足球赛激战正酣：东道主表现令人瞩目', viewCount: 18765 },
  { id: 1, title: '2024年经济发展新趋势：数字化转型成为核心驱动力', viewCount: 15234 },
  { id: 8, title: '国际合作新进展：多边贸易体系迎来新机遇', viewCount: 14321 },
  { id: 3, title: '新能源汽车销量创新高：政策推动与市场认可双重驱动', viewCount: 12567 },
  { id: 7, title: '健康中国行动：全民健身热潮持续升温', viewCount: 11234 },
  { id: 2, title: '春季旅游热潮来袭：国内热门目的地预订量激增', viewCount: 8921 },
  { id: 5, title: '人工智能技术在医疗领域取得重大突破', viewCount: 9876 },
  { id: 6, title: '教育改革新政策：素质教育全面推进', viewCount: 7654 }
];

module.exports = [
  // 获取分类列表
  {
    url: '/api/categories',
    type: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: categories
      };
    }
  },

  // 获取资讯列表
  {
    url: '/api/articles',
    type: 'get',
    response: (config) => {
      const { categoryId, page = 1, pageSize = 10 } = config.query;
      
      let filteredArticles = articles;
      if (categoryId) {
        filteredArticles = articles.filter(article => article.categoryId == categoryId);
      }
      
      // 按发布时间倒序排序
      filteredArticles.sort((a, b) => new Date(b.publishTime) - new Date(a.publishTime));
      
      const start = (page - 1) * pageSize;
      const end = start + parseInt(pageSize);
      const list = filteredArticles.slice(start, end);
      
      return {
        code: 200,
        message: 'success',
        data: {
          list,
          total: filteredArticles.length,
          page: parseInt(page),
          pageSize: parseInt(pageSize)
        }
      };
    }
  },

  // 获取热门推荐
  {
    url: '/api/articles/hot',
    type: 'get',
    response: (config) => {
      const { limit = 10 } = config.query;
      const list = hotArticles.slice(0, parseInt(limit));
      
      return {
        code: 200,
        message: 'success',
        data: list
      };
    }
  },

  // 获取资讯详情
  {
    url: '/api/articles/:id',
    type: 'get',
    response: (config) => {
      const id = config.params?.id || config.query?.id;
      const article = articles.find(a => a.id == id);
      
      if (article) {
        return {
          code: 200,
          message: 'success',
          data: article
        };
      } else {
        return {
          code: 404,
          message: '文章不存在'
        };
      }
    }
  }
];