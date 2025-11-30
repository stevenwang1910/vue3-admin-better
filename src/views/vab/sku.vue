<template>
  <div class="sku-container">
    <el-card shadow="hover">
      <div class="search-container">
        <el-button type="primary" @click="handleAdd" style="margin-bottom: 10px;">新增SKU</el-button>
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="商品名称">
            <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable />
          </el-form-item>
          <el-form-item label="SKU编码">
            <el-input v-model="searchForm.skuCode" placeholder="请输入SKU编码" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="启用" value="enabled" />
              <el-option label="停用" value="disabled" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-container">
        <el-table v-loading="loading" :data="skuList" border stripe>
          <el-table-column prop="skuCode" label="SKU编码" />
          <el-table-column prop="skuName" label="SKU名称" />
          <el-table-column prop="productName" label="所属商品" />
          <el-table-column prop="status" label="状态">
            <template #default="{ row }">
              <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
                {{ row.status === 'enabled' ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="price" label="价格">
            <template #default="{ row }">
              ¥{{ row.price }}
            </template>
          </el-table-column>
          <el-table-column prop="stock" label="库存" />
          <el-table-column prop="createTime" label="创建时间" />
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button type="text" @click="handleEdit(row)">编辑</el-button>
              <el-button type="text" @click="handleDelete(row)">删除</el-button>
              <el-button
                type="text"
                @click="handleStatusChange(row)"
                :type="row.status === 'enabled' ? 'danger' : 'success'"
              >
                {{ row.status === 'enabled' ? '停用' : '启用' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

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

    <!-- SKU编辑对话框 -->
    <el-dialog v-model="skuDialogVisible" :title="editingSku ? '编辑SKU' : '添加SKU'" width="600px">
      <el-form ref="skuFormRef" :model="skuForm" :rules="skuRules" label-width="100px">
        <el-form-item label="商品名称" prop="productName">
          <el-input v-model="skuForm.productName" :disabled="editingSku !== null" />
        </el-form-item>
        <el-form-item label="SKU编码" prop="skuCode">
          <el-input v-model="skuForm.skuCode" />
        </el-form-item>
        <el-form-item label="SKU名称" prop="skuName">
          <el-input v-model="skuForm.skuName" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="skuForm.status" placeholder="请选择状态">
            <el-option label="启用" value="enabled" />
            <el-option label="停用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="skuForm.sort" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="skuForm.remark" type="textarea" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="skuDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveSku">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';

const router = useRouter();

// 响应式数据
const loading = ref(false);
const skuList = ref([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

const searchForm = ref({
  productName: '',
  skuCode: '',
  status: ''
});

const skuDialogVisible = ref(false);
const editingSku = ref(null);
const skuFormRef = ref(null);

const skuForm = ref({
  productName: '',
  skuCode: '',
  skuName: '',
  status: 'enabled',
  sort: 0,
  remark: ''
});

const skuRules = ref({
  productName: [{ required: true, trigger: 'blur', message: '请输入商品名称' }],
  skuCode: [{ required: true, trigger: 'blur', message: '请输入SKU编码' }],
  skuName: [{ required: true, trigger: 'blur', message: '请输入SKU名称' }],
  status: [{ required: true, trigger: 'change', message: '请选择状态' }]
});

// 生命周期钩子
onMounted(() => {
  fetchSKUList();
});

// 方法
const fetchSKUList = async () => {
  loading.value = true;
  try {
    // 这里应该调用API，暂时用模拟数据
    const response = await fetch(`/vab-mock-server/sku/list?page=${currentPage.value}&size=${pageSize.value}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    skuList.value = data.data.list;
    total.value = data.data.total;
  } catch (error) {
    ElMessage.error('获取SKU列表失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  currentPage.value = 1;
  fetchSKUList();
};

const handleReset = () => {
  searchForm.value = {
    productName: '',
    skuCode: '',
    status: ''
  };
  currentPage.value = 1;
  fetchSKUList();
};

const handleSizeChange = (val) => {
  pageSize.value = val;
  currentPage.value = 1;
  fetchSKUList();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  fetchSKUList();
};

const handleEdit = (row) => {
  editingSku.value = row;
  skuForm.value = { ...row };
  skuDialogVisible.value = true;
};

const handleAdd = () => {
  editingSku.value = null;
  skuForm.value = {
    productName: '',
    skuCode: '',
    skuName: '',
    status: 'enabled',
    sort: 0,
    remark: ''
  };
  skuDialogVisible.value = true;
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这个SKU吗？', '提示', {
      type: 'warning'
    });
    // 这里应该调用API，暂时用模拟数据
    const response = await fetch(`/vab-mock-server/sku/${row.id}`, { method: 'DELETE' });
    const data = await response.json();
    if (data.code === 200) {
      ElMessage.success('删除成功');
      fetchSKUList();
    } else {
      ElMessage.error('删除失败');
    }
  } catch (error) {
    ElMessage.info('已取消删除');
  }
};

const handleStatusChange = async (row) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled';
  try {
    // 这里应该调用API，暂时用模拟数据
    const response = await fetch(`/vab-mock-server/sku/${row.id}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    });
    const data = await response.json();
    if (data.code === 200) {
      ElMessage.success(`${newStatus === 'enabled' ? '启用' : '停用'}成功`);
      fetchSKUList();
    } else {
      ElMessage.error(`${newStatus === 'enabled' ? '启用' : '停用'}失败`);
    }
  } catch (error) {
    ElMessage.error(`${newStatus === 'enabled' ? '启用' : '停用'}失败`);
  }
};

const saveSku = async () => {
  if (!skuFormRef.value) return;
  try {
    await skuFormRef.value.validate();
    // 这里应该调用API，暂时用模拟数据
    const response = await fetch('/vab-mock-server/sku/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(skuForm.value)
    });
    const data = await response.json();
    if (data.code === 200) {
      ElMessage.success('保存成功');
      skuDialogVisible.value = false;
      fetchSKUList();
    } else {
      ElMessage.error('保存失败');
    }
  } catch (error) {
    ElMessage.error('表单验证失败');
  }
};
</script>

<style lang="scss" scoped>
.sku-container {
  padding: 20px;
}

.search-container {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style>