<template>
  <div class="news-aggregation">
    <!-- 顶部横幅区域 -->
    <div class="banner-section">
      <div class="banner-image">
        <img src="@/assets/login_images/background.jpg" alt="资讯横幅" />
        <div class="banner-overlay">
          <h1 class="channel-title">{{ currentCategory?.name || '资讯中心' }}</h1>
        </div>
      </div>
    </div>

    <div class="content-wrapper">
      <!-- 左侧导航栏 -->
      <div class="left-sidebar">
        <div class="category-nav">
          <h3>分类导航</h3>
          <ul class="category-list">
            <li
              v-for="category in categories"
              :key="category.id"
              :class="['category-item', { active: currentCategory?.id === category.id }]"
              @click="handleCategoryChange(category)"
              :title="category.description"
            >
              <i :class="category.icon || 'el-icon-document'"></i>
              {{ category.name }}
            </li>
          </ul>
        </div>
      </div>

      <!-- 主内容区 -->
      <div class="main-content">
        <div class="article-list">
          <div
            v-for="article in articles"
            :key="article.id"
            class="article-item"
            @click="handleArticleClick(article)"
          >
            <div class="article-image" v-if="article.image">
              <img :src="article.image" :alt="article.title" />
            </div>
            <div class="article-content">
              <h3 class="article-title">{{ article.title }}</h3>
              <p class="article-summary">{{ article.summary }}</p>
              <div class="article-meta">
                <span class="publish-time">{{ formatTime(article.publishTime) }}</span>
                <span class="category-tag">{{ article.categoryName }}</span>
                <span class="view-count" v-if="article.viewCount">
                  <i class="el-icon-view"></i>
                  {{ article.viewCount }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- 加载更多 -->
          <div class="load-more" v-if="hasMore">
            <el-button
              type="primary"
              :loading="loading"
              @click="loadMore"
            >
              {{ loading ? '加载中...' : '加载更多' }}
            </el-button>
          </div>
        </div>
      </div>

      <!-- 右侧推荐区 -->
      <div class="right-sidebar">
        <div class="hot-articles">
          <h3>热门推荐</h3>
          <ul class="hot-list">
            <li
              v-for="(article, index) in hotArticles"
              :key="article.id"
              :class="['hot-item', { 'top-three': index < 3 }]"
              @click="handleArticleClick(article)"
            >
              <span class="rank-number">{{ index + 1 }}</span>
              <span class="hot-title">{{ article.title }}</span>
              <span class="hot-views" v-if="article.viewCount">
                {{ formatNumber(article.viewCount) }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getCategories, getArticles, getHotArticles } from '@/api/news';

export default {
  name: 'NewsAggregation',
  setup() {
    const route = useRoute();
    const router = useRouter();
    
    // 数据状态
    const categories = ref([]);
    const articles = ref([]);
    const hotArticles = ref([]);
    const currentCategory = ref(null);
    const loading = ref(false);
    const hasMore = ref(true);
    
    // 分页参数
    const pagination = reactive({
      page: 1,
      pageSize: 10,
      total: 0
    });

    // 获取分类列表
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        categories.value = res.data || [];
        
        // 设置默认分类
        if (categories.value.length > 0 && !currentCategory.value) {
          const categoryId = route.query.categoryId;
          if (categoryId) {
            currentCategory.value = categories.value.find(c => c.id == categoryId);
          } else {
            currentCategory.value = categories.value[0];
          }
        }
      } catch (error) {
        ElMessage.error('获取分类失败');
      }
    };

    // 获取资讯列表
    const fetchArticles = async (loadMore = false) => {
      if (loading.value) return;
      
      loading.value = true;
      try {
        const params = {
          page: loadMore ? pagination.page + 1 : 1,
          pageSize: pagination.pageSize
        };
        
        if (currentCategory.value) {
          params.categoryId = currentCategory.value.id;
        }
        
        const res = await getArticles(params);
        const data = res.data || {};
        
        if (loadMore) {
          articles.value.push(...(data.list || []));
          pagination.page++;
        } else {
          articles.value = data.list || [];
          pagination.page = 1;
        }
        
        pagination.total = data.total || 0;
        hasMore.value = articles.value.length < pagination.total;
        
      } catch (error) {
        ElMessage.error('获取资讯列表失败');
      } finally {
        loading.value = false;
      }
    };

    // 获取热门推荐
    const fetchHotArticles = async () => {
      try {
        const res = await getHotArticles({ limit: 10 });
        hotArticles.value = res.data || [];
      } catch (error) {
        console.error('获取热门推荐失败:', error);
      }
    };

    // 分类切换
    const handleCategoryChange = (category) => {
      currentCategory.value = category;
      // 更新URL参数
      router.push({
        query: { ...route.query, categoryId: category.id }
      });
      // 重新加载数据
      fetchArticles(false);
    };

    // 文章点击
    const handleArticleClick = (article) => {
      console.log('Navigating to article:', article);
      console.log('Article ID:', article.id);
      
      if (!article.id) {
        console.error('Article ID is missing!');
        return;
      }
      
      try {
        router.push({
          name: 'ArticleDetail',
          params: { id: article.id.toString() }
        });
      } catch (error) {
        console.error('Navigation error:', error);
      }
    };

    // 加载更多
    const loadMore = () => {
      fetchArticles(true);
    };

    // 格式化时间
    const formatTime = (time) => {
      if (!time) return '';
      const date = new Date(time);
      const now = new Date();
      const diff = now - date;
      
      if (diff < 60000) {
        return '刚刚';
      } else if (diff < 3600000) {
        return Math.floor(diff / 60000) + '分钟前';
      } else if (diff < 86400000) {
        return Math.floor(diff / 3600000) + '小时前';
      } else if (diff < 604800000) {
        return Math.floor(diff / 86400000) + '天前';
      } else {
        return date.toLocaleDateString('zh-CN');
      }
    };

    // 格式化数字
    const formatNumber = (num) => {
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + '万';
      }
      return num.toString();
    };

    // 监听路由变化
    watch(() => route.query.categoryId, (newVal) => {
      if (newVal && categories.value.length > 0) {
        const category = categories.value.find(c => c.id == newVal);
        if (category && category.id !== currentCategory.value?.id) {
          currentCategory.value = category;
          fetchArticles(false);
        }
      }
    });

    // 初始化
    onMounted(() => {
      fetchCategories();
      fetchArticles();
      fetchHotArticles();
    });

    return {
      categories,
      articles,
      hotArticles,
      currentCategory,
      loading,
      hasMore,
      handleCategoryChange,
      handleArticleClick,
      loadMore,
      formatTime,
      formatNumber
    };
  }
};
</script>

<style lang="scss" scoped>
.news-aggregation {
  min-height: calc(100vh - 84px);
  background-color: #f5f5f5;

  .banner-section {
    position: relative;
    height: 300px;
    overflow: hidden;

    .banner-image {
      position: relative;
      width: 100%;
      height: 100%;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .banner-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
        padding: 40px 20px 20px;

        .channel-title {
          color: white;
          font-size: 32px;
          font-weight: bold;
          margin: 0;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }
      }
    }
  }

  .content-wrapper {
    display: flex;
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
    gap: 20px;

    .left-sidebar {
      flex: 0 0 200px;

      .category-nav {
        background: white;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        h3 {
          margin: 0 0 15px 0;
          color: #333;
          font-size: 16px;
          font-weight: bold;
        }

        .category-list {
          list-style: none;
          padding: 0;
          margin: 0;

          .category-item {
            display: flex;
            align-items: center;
            padding: 12px 15px;
            margin: 5px 0;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.3s ease;
            color: #666;
            font-size: 14px;

            i {
              margin-right: 8px;
              font-size: 16px;
            }

            &:hover {
              background-color: #f0f7ff;
              color: #409eff;
            }

            &.active {
              background-color: #409eff;
              color: white;
            }
          }
        }
      }
    }

    .main-content {
      flex: 1;
      min-width: 0;

      .article-list {
        background: white;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        .article-item {
          display: flex;
          padding: 20px 0;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          transition: all 0.3s ease;

          &:hover {
            background-color: #fafafa;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }

          &:last-child {
            border-bottom: none;
          }

          .article-image {
            flex: 0 0 180px;
            height: 120px;
            margin-right: 20px;
            border-radius: 6px;
            overflow: hidden;

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
          }

          .article-content {
            flex: 1;
            min-width: 0;

            .article-title {
              margin: 0 0 10px 0;
              color: #333;
              font-size: 18px;
              font-weight: bold;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .article-summary {
              margin: 0 0 15px 0;
              color: #666;
              font-size: 14px;
              line-height: 1.6;
              overflow: hidden;
              text-overflow: ellipsis;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
            }

            .article-meta {
              display: flex;
              align-items: center;
              gap: 15px;
              font-size: 12px;
              color: #999;

              .publish-time {
                flex: 1;
              }

              .category-tag {
                background: #f0f7ff;
                color: #409eff;
                padding: 2px 8px;
                border-radius: 4px;
              }

              .view-count {
                display: flex;
                align-items: center;
                gap: 3px;
              }
            }
          }
        }

        .load-more {
          text-align: center;
          padding: 30px 0;
        }
      }
    }

    .right-sidebar {
      flex: 0 0 300px;

      .hot-articles {
        background: white;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        h3 {
          margin: 0 0 15px 0;
          color: #333;
          font-size: 16px;
          font-weight: bold;
        }

        .hot-list {
          list-style: none;
          padding: 0;
          margin: 0;

          .hot-item {
            display: flex;
            align-items: center;
            padding: 10px 0;
            cursor: pointer;
            transition: all 0.3s ease;
            border-bottom: 1px solid #f0f0f0;

            &:hover {
              background-color: #fafafa;
              transform: translateX(5px);
            }

            &:last-child {
              border-bottom: none;
            }

            .rank-number {
              flex: 0 0 25px;
              text-align: center;
              font-weight: bold;
              color: #999;
              font-size: 14px;
            }

            .hot-title {
              flex: 1;
              margin: 0 10px;
              color: #333;
              font-size: 14px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .hot-views {
              color: #999;
              font-size: 12px;
            }

            &.top-three {
              .rank-number {
                color: #ff6b6b;
                font-size: 16px;
              }

              .hot-title {
                color: #333;
                font-weight: bold;
              }
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .news-aggregation .content-wrapper {
    .right-sidebar {
      flex: 0 0 250px;
    }
  }
}

@media (max-width: 992px) {
  .news-aggregation .content-wrapper {
    flex-direction: column;

    .left-sidebar,
    .right-sidebar {
      flex: 1;
      width: 100%;
    }

    .main-content {
      order: -1;
    }
  }
}

@media (max-width: 768px) {
  .news-aggregation {
    .banner-section {
      height: 200px;

      .banner-overlay .channel-title {
        font-size: 24px;
      }
    }

    .content-wrapper {
      padding: 10px;

      .article-item {
        flex-direction: column;

        .article-image {
          flex: 1;
          width: 100%;
          height: 180px;
          margin-right: 0;
          margin-bottom: 15px;
        }
      }
    }
  }
}
</style>