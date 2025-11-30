<template>
  <div class="coupon-container">
    <!-- 顶部操作区 -->
    <el-card class="search-card" shadow="never">
      <div class="search-header">
        <div class="search-left">
          <el-button 
            type="primary" 
            icon="Plus"
            @click="handleAdd"
            v-permissions="['admin']"
          >
            添加优惠券
          </el-button>
        </div>
        <div class="search-right">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入优惠券名称"
            clearable
            style="width: 250px; margin-right: 10px"
            @clear="handleSearch"
            @keyup.enter="handleSearch"
          />
          <el-button type="primary" icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button icon="Refresh" @click="handleReset">
            重置
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 列表区 -->
    <el-card class="table-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
        @row-click="handleRowClick"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="优惠券名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="discountContent" label="优惠内容" width="120" align="center" />
        <el-table-column prop="thresholdAmount" label="门槛金额" width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.thresholdAmount > 0">¥{{ row.thresholdAmount }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="maxDiscount" label="最大优惠" width="100" align="center">
          <template #default="{ row }">
            ¥{{ row.maxDiscount }}
          </template>
        </el-table-column>
        <el-table-column prop="totalCount" label="总数" width="80" align="center" />
        <el-table-column prop="usedCount" label="已用" width="80" align="center" />
        <el-table-column label="使用率" width="100" align="center">
          <template #default="{ row }">
            <el-progress 
              :percentage="Math.round((row.usedCount / row.totalCount) * 100)" 
              :stroke-width="8"
            />
          </template>
        </el-table-column>
        <el-table-column label="有效期" width="200" align="center">
          <template #default="{ row }">
            <div>{{ row.startTime }}</div>
            <div>至</div>
            <div>{{ row.endTime }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              icon="Edit"
              @click.stop="handleEdit(row)"
              v-permissions="['admin']"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              icon="Delete"
              @click.stop="handleDelete(row)"
              v-permissions="['admin']"
              :disabled="row.status === '启用'"
            >
              删除
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              icon="Promotion"
              @click.stop="handlePublish(row)"
              v-permissions="['admin']"
              :disabled="row.status === '已过期' || row.status === '启用'"
            >
              发布
            </el-button>
            <el-button
              type="info"
              link
              size="small"
              icon="Document"
              @click.stop="handleRecords(row)"
            >
              领取记录
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页区 -->
      <div class="pagination-container">
        <div class="pagination-info">
          共 {{ total }} 条
        </div>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { getCouponList, deleteCoupon, publishCoupon } from '@/api/coupon'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const searchForm = reactive({
  name: ''
})

// 计算属性
const getTypeTag = computed(() => (type) => {
  const typeMap = {
    '满减券': 'warning',
    '折扣券': 'success',
    '无门槛券': 'info'
  }
  return typeMap[type] || 'info'
})

const getStatusTag = computed(() => (status) => {
  const statusMap = {
    '启用': 'success',
    '停用': 'info',
    '已过期': 'danger'
  }
  return statusMap[status] || 'info'
})

// 方法
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      name: searchForm.name,
      page: currentPage.value,
      size: pageSize.value
    }
    const { data } = await getCouponList(params)
    tableData.value = data.list
    total.value = data.total
  } catch (error) {
    ElMessage.error('获取数据失败')
    console.error('获取优惠券列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  currentPage.value = 1
  pageSize.value = 10
  fetchData()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

const handleRowClick = (row) => {
  // 行点击事件，可以扩展查看详情功能
  console.log('点击行:', row)
}

const handleAdd = () => {
  router.push('/coupon/create')
}

const handleEdit = (row) => {
  router.push(`/coupon/edit/${row.id}`)
}

const handleDelete = async (row) => {
  if (row.status === '启用') {
    ElMessage.warning('已启用的优惠券不能删除')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除优惠券 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await deleteCoupon(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('删除优惠券失败:', error)
    }
  }
}

const handlePublish = async (row) => {
  if (row.status === '已过期') {
    ElMessage.warning('已过期的优惠券不能发布')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要发布优惠券 "${row.name}" 吗？`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await publishCoupon(row.id)
    ElMessage.success('发布成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
      console.error('发布优惠券失败:', error)
    }
  }
}

const handleRecords = (row) => {
  router.push(`/coupon/records/${row.id}`)
}

// 生命周期
onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.coupon-container {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
    
    .search-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .search-left {
        flex: 1;
      }
      
      .search-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }
    }
  }
  
  .table-card {
    .pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 20px;
      
      .pagination-info {
        color: #606266;
        font-size: 14px;
      }
    }
  }
}

// 表格行悬停效果
:deep(.el-table__row:hover) {
  cursor: pointer;
  background-color: #f5f7fa !important;
}

// 操作按钮悬停效果
:deep(.el-button--primary.is-link:hover) {
  color: #409eff !important;
}

:deep(.el-button--danger.is-link:hover) {
  color: #f56c6c !important;
}

:deep(.el-button--success.is-link:hover) {
  color: #67c23a !important;
}

:deep(.el-button--info.is-link:hover) {
  color: #909399 !important;
}
</style>