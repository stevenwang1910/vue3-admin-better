<template>
  <div class="coupon-records-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>优惠券领取记录</span>
          <el-button 
            type="primary" 
            icon="Back"
            @click="handleBack"
          >
            返回列表
          </el-button>
        </div>
      </template>
      
      <!-- 优惠券信息 -->
      <div class="coupon-info" v-if="couponInfo">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="优惠券名称">{{ couponInfo.name }}</el-descriptions-item>
          <el-descriptions-item label="类型">
            <el-tag :type="getTypeTag(couponInfo.type)">{{ couponInfo.type }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="优惠内容">{{ couponInfo.discountContent }}</el-descriptions-item>
          <el-descriptions-item label="总数">{{ couponInfo.totalCount }}</el-descriptions-item>
          <el-descriptions-item label="已用">{{ couponInfo.usedCount }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(couponInfo.status)">{{ couponInfo.status }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 记录列表 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%; margin-top: 20px"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="userName" label="用户名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="receiveTime" label="领取时间" width="180" align="center" />
        <el-table-column prop="useTime" label="使用时间" width="180" align="center">
          <template #default="{ row }">
            <span v-if="row.useTime">{{ row.useTime }}</span>
            <span v-else style="color: #909399">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="订单号" min-width="180" align="center">
          <template #default="{ row }">
            <span v-if="row.orderNo">{{ row.orderNo }}</span>
            <span v-else style="color: #909399">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getRecordStatusTag(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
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
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCouponRecords, getCouponList } from '@/api/coupon'

const router = useRouter()
const route = useRoute()

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const couponInfo = ref(null)
const couponId = ref(route.params.id)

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

const getRecordStatusTag = computed(() => (status) => {
  const statusMap = {
    '已使用': 'success',
    '未使用': 'info'
  }
  return statusMap[status] || 'info'
})

// 方法
const fetchCouponInfo = async () => {
  try {
    const { data } = await getCouponList({ page: 1, size: 100 })
    const coupon = data.list.find(item => item.id == couponId.value)
    if (coupon) {
      couponInfo.value = coupon
    }
  } catch (error) {
    console.error('获取优惠券信息失败:', error)
  }
}

const fetchRecords = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value
    }
    const { data } = await getCouponRecords(couponId.value, params)
    tableData.value = data.list
    total.value = data.total
  } catch (error) {
    ElMessage.error('获取领取记录失败')
    console.error('获取领取记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchRecords()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchRecords()
}

const handleBack = () => {
  router.push('/coupon')
}

// 生命周期
onMounted(() => {
  fetchCouponInfo()
  fetchRecords()
})
</script>

<style lang="scss" scoped>
.coupon-records-container {
  padding: 20px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .coupon-info {
    margin-bottom: 20px;
  }
  
  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}
</style>