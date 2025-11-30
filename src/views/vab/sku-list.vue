<template>
  <div class="sku-list-container">
    <!-- 页面标题 -->
    <vab-page-header title="SKU管理" />
    
    <!-- 搜索表单 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline @submit.prevent>
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入商品名称/SKU名称/SKU编码"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="SKU编码">
          <el-input
            v-model="searchForm.skuCode"
            placeholder="请输入SKU编码"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="全部" value="" />
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><refresh /></el-icon>
            重置
          </el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><plus /></el-icon>
            新增SKU
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="skuCode" label="SKU编码" width="120" />
        <el-table-column prop="skuName" label="SKU名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="productName" label="所属商品" min-width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100" align="right">
          <template #default="{ row }">
            ¥{{ (row.price || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="center" />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><edit /></el-icon>
              编辑
            </el-button>
            <el-button
              :type="row.status === 1 ? 'danger' : 'success'"
              link
              @click="handleToggleStatus(row)"
            >
              <el-icon><switch-button /></el-icon>
              {{ row.status === 1 ? '停用' : '启用' }}
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  SwitchButton,
  Delete,
} from '@element-plus/icons-vue'
import { getSkuList, deleteSku, toggleSkuStatus } from '@/api/sku'

export default {
  name: 'SkuList',
  components: {
    Search,
    Refresh,
    Plus,
    Edit,
    SwitchButton,
    Delete,
  },
  setup() {
    const router = useRouter()
    const loading = ref(false)
    const tableData = ref([])
    const pagination = reactive({
      page: 1,
      size: 10,
      total: 0,
    })
    const searchForm = reactive({
      keyword: '',
      skuCode: '',
      status: '',
    })

    // 获取列表数据
    const fetchData = async () => {
      loading.value = true
      try {
        const params = {
          ...searchForm,
          page: pagination.page,
          size: pagination.size,
        }
        const res = await getSkuList(params)
        if (res.code === 200) {
          tableData.value = res.data.list
          pagination.total = res.data.total
        }
      } catch (error) {
        ElMessage.error('获取数据失败')
      } finally {
        loading.value = false
      }
    }

    // 搜索
    const handleSearch = () => {
      pagination.page = 1
      fetchData()
    }

    // 重置
    const handleReset = () => {
      searchForm.keyword = ''
      searchForm.skuCode = ''
      searchForm.status = ''
      handleSearch()
    }

    // 新增
    const handleAdd = () => {
      router.push('/vab/sku-edit')
    }

    // 编辑
    const handleEdit = (row) => {
      router.push(`/vab/sku-edit?id=${row.id}`)
    }

    // 切换状态
    const handleToggleStatus = async (row) => {
      try {
        const newStatus = row.status === 1 ? 0 : 1
        const res = await toggleSkuStatus(row.id, newStatus)
        if (res.code === 200) {
          row.status = newStatus
          ElMessage.success('状态更新成功')
        }
      } catch (error) {
        ElMessage.error('状态更新失败')
      }
    }

    // 删除
    const handleDelete = (row) => {
      ElMessageBox.confirm(
        `确定要删除SKU "${row.skuName}" 吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )
        .then(async () => {
          try {
            const res = await deleteSku(row.id)
            if (res.code === 200) {
              ElMessage.success('删除成功')
              fetchData()
            } else if (res.code === 400) {
              ElMessage.warning(res.message)
            }
          } catch (error) {
            ElMessage.error('删除失败')
          }
        })
        .catch(() => {})
    }

    // 分页大小改变
    const handleSizeChange = (val) => {
      pagination.size = val
      fetchData()
    }

    // 当前页改变
    const handleCurrentChange = (val) => {
      pagination.page = val
      fetchData()
    }

    onMounted(() => {
      fetchData()
    })

    return {
      loading,
      tableData,
      pagination,
      searchForm,
      handleSearch,
      handleReset,
      handleAdd,
      handleEdit,
      handleToggleStatus,
      handleDelete,
      handleSizeChange,
      handleCurrentChange,
    }
  },
}
</script>

<style lang="scss" scoped>
.sku-list-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  .el-table {
    margin-bottom: 20px;
  }
}

.el-pagination {
  display: flex;
  justify-content: flex-end;
}
</style>