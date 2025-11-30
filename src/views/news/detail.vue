<template>
  <div class="article-detail">
    <div class="article-header">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/vab/news' }">资讯中心</el-breadcrumb-item>
        <el-breadcrumb-item v-if="article && article.categoryName">{{ article.categoryName }}</el-breadcrumb-item>
        <el-breadcrumb-item v-else>文章详情</el-breadcrumb-item>
        <el-breadcrumb-item>文章详情</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="article-content" v-if="article">
      <h1 class="article-title">{{ article.title }}</h1>
      
      <div class="article-meta">
        <span class="author">
          <i class="el-icon-user"></i>
          {{ article.author }}
        </span>
        <span class="publish-time">
          <i class="el-icon-time"></i>
          {{ formatTime(article.publishTime) }}
        </span>
        <span class="view-count">
          <i class="el-icon-view"></i>
          {{ formatNumber(article.viewCount) }} 阅读
        </span>
        <span class="category">
          <i class="el-icon-folder"></i>
          {{ article.categoryName }}
        </span>
      </div>

      <div class="article-image" v-if="article.image">
        <img :src="article.image" :alt="article.title" />
      </div>

      <div class="article-body">
        <p>{{ article.summary }}</p>
        <p>
          这是一篇关于{{ article.title }}的详细报道。文章内容包含了丰富的信息和深入的分析，
          为读者提供了全面的视角和独到的见解。通过专业的报道和详实的数据，
          帮助读者更好地了解相关领域的发展动态和趋势变化。
        </p>
        <p>
          在当前快速发展的时代背景下，相关领域的创新和变革正在加速推进。
          无论是技术突破、政策调整还是市场变化，都对行业发展产生着深远影响。
          我们将持续关注相关动态，为读者带来更多优质的内容。
        </p>
        <p>
          感谢您对本文的关注。如果您对相关内容有任何疑问或建议，欢迎随时与我们联系。
          我们将不断完善内容质量，为读者提供更好的阅读体验。
        </p>
      </div>

      <div class="article-footer">
        <div class="tags">
          <el-tag size="small" v-for="tag in getTags()" :key="tag">{{ tag }}</el-tag>
        </div>
        <div class="share-buttons">
          <el-button size="small" icon="el-icon-share">分享</el-button>
          <el-button size="small" icon="el-icon-star">收藏</el-button>
        </div>
      </div>
    </div>

    <div class="loading" v-else>
      <el-skeleton :rows="5" animated />
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getArticleDetail } from '@/api/news';

export default {
  name: 'ArticleDetail',
  setup() {
    const route = useRoute();
    const article = ref(null);
    const loading = ref(true);

    // 获取文章详情
    const fetchArticleDetail = async () => {
      try {
        console.log('Route params:', route.params);
        const id = route.params.id;
        
        if (!id) {
          console.error('No article ID found in route params');
          ElMessage.error('文章ID缺失');
          loading.value = false;
          return;
        }
        
        console.log('Fetching article with ID:', id);
        const res = await getArticleDetail(id);
        article.value = res.data;
      } catch (error) {
        console.error('Failed to fetch article detail:', error);
        ElMessage.error('获取文章详情失败');
      } finally {
        loading.value = false;
      }
    };

    // 格式化时间
    const formatTime = (time) => {
      if (!time) return '';
      const date = new Date(time);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    // 格式化数字
    const formatNumber = (num) => {
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + '万';
      }
      return num.toString();
    };

    // 获取标签
    const getTags = () => {
      if (!article.value) return [];
      const tags = [];
      if (article.value.categoryName) {
        tags.push(article.value.categoryName);
      }
      tags.push('热门', '推荐');
      return tags;
    };

    onMounted(() => {
      fetchArticleDetail();
    });

    // 监听路由参数变化
    watch(() => route.params.id, (newId, oldId) => {
      if (newId && newId !== oldId) {
        console.log('Route ID changed from', oldId, 'to', newId);
        fetchArticleDetail();
      }
    });

    return {
      article,
      loading,
      formatTime,
      formatNumber,
      getTags
    };
  }
};
</script>

<style lang="scss" scoped>
.article-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: white;
  min-height: calc(100vh - 84px);

  .article-header {
    margin-bottom: 20px;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
  }

  .article-content {
    .article-title {
      font-size: 28px;
      font-weight: bold;
      color: #333;
      margin: 0 0 20px 0;
      line-height: 1.4;
    }

    .article-meta {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 30px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 6px;
      font-size: 14px;
      color: #666;

      span {
        display: flex;
        align-items: center;
        gap: 5px;

        i {
          font-size: 16px;
        }
      }
    }

    .article-image {
      margin-bottom: 30px;
      text-align: center;

      img {
        max-width: 100%;
        max-height: 400px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }
    }

    .article-body {
      font-size: 16px;
      line-height: 1.8;
      color: #333;
      margin-bottom: 40px;

      p {
        margin-bottom: 20px;
        text-indent: 2em;
      }
    }

    .article-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 20px;
      border-top: 1px solid #f0f0f0;

      .tags {
        display: flex;
        gap: 10px;
      }

      .share-buttons {
        display: flex;
        gap: 10px;
      }
    }
  }

  .loading {
    padding: 40px 20px;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .article-detail {
    padding: 15px;

    .article-content {
      .article-title {
        font-size: 22px;
      }

      .article-meta {
        flex-wrap: wrap;
        gap: 10px;
        font-size: 12px;
      }

      .article-body {
        font-size: 14px;
      }

      .article-footer {
        flex-direction: column;
        gap: 15px;
        align-items: flex-start;
      }
    }
  }
}
</style>