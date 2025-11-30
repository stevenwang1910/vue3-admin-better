<template>
  <div class="sku-edit-container">
    <vab-page-header :title="skuId ? 'SKU编辑' : 'SKU新增'" />
    
    <el-form
      ref="skuFormRef"
      :model="skuForm"
      :rules="rules"
      label-width="120px"
      class="sku-form"
    >
      <!-- 基本信息 -->
      <el-card class="form-card" title="基本信息">
        <template #header>
          <span>基本信息</span>
        </template>
        
        <el-form-item label="商品名称" prop="productId">
          <el-select
            v-model="skuForm.productId"
            placeholder="请选择商品"
            filterable
            @change="handleProductChange"
          >
            <el-option
              v-for="item in productList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="SKU编码" prop="skuCode">
          <el-input
            v-model="skuForm.skuCode"
            placeholder="请输入SKU编码"
            @blur="checkSkuCode"
          />
        </el-form-item>
        
        <el-form-item label="SKU名称" prop="skuName">
          <el-input
            v-model="skuForm.skuName"
            placeholder="请输入SKU名称"
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="skuForm.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="排序" prop="sort">
          <el-input-number
            v-model="skuForm.sort"
            :min="0"
            :max="999"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="skuForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-card>

      <!-- 规格配置 -->
      <el-card class="form-card" title="规格配置">
        <template #header>
          <span>规格配置</span>
          <el-button type="primary" size="small" @click="addSpecGroup">
            <el-icon><plus /></el-icon>
            添加规格组
          </el-button>
        </template>
        
        <div class="spec-groups">
          <div
            v-for="(group, groupIndex) in specGroups"
            :key="groupIndex"
            class="spec-group"
          >
            <div class="spec-group-header">
              <el-input
                v-model="group.name"
                placeholder="规格组名称"
                class="group-name-input"
                @change="generateSkuCombinations"
              />
              <el-button
                type="danger"
                size="small"
                link
                @click="removeSpecGroup(groupIndex)"
              >
                <el-icon><delete /></el-icon>
                删除组
              </el-button>
            </div>
            
            <div class="spec-values">
              <div class="spec-value-input">
                <el-input
                  v-model="group.newValue"
                  placeholder="输入规格值后点击添加"
                  @keyup.enter="addSpecValue(groupIndex)"
                />
                <el-button type="primary" size="small" @click="addSpecValue(groupIndex)">
                  添加
                </el-button>
              </div>
              
              <div class="spec-value-tags">
                <el-tag
                  v-for="(value, valueIndex) in group.values"
                  :key="valueIndex"
                  closable
                  @close="removeSpecValue(groupIndex, valueIndex)"
                >
                  {{ value }}
                </el-tag>
              </div>
            </div>
          </div>
          
          <div v-if="specGroups.length === 0" class="empty-spec">
            <el-empty description="暂无规格组，请先添加规格组" />
          </div>
        </div>
      </el-card>

      <!-- SKU组合生成 -->
      <el-card class="form-card" title="SKU组合">
        <template #header>
          <span>SKU组合</span>
          <div class="batch-actions">
            <el-button type="warning" size="small" @click="showBatchPriceDialog">
              批量设置价格
            </el-button>
            <el-button type="warning" size="small" @click="showBatchStockDialog">
              批量设置库存
            </el-button>
            <el-button type="warning" size="small" @click="showBatchImageDialog">
              批量更换主图
            </el-button>
          </div>
        </template>
        
        <div v-if="skuCombinations.length === 0" class="empty-combinations">
          <el-empty description="请配置规格组并生成SKU组合" />
        </div>
        
        <div v-else class="sku-combinations">
          <el-table
            :data="skuCombinations"
            border
            style="width: 100%"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="55" />
            
            <el-table-column
              v-for="(spec, specIndex) in getSpecHeaders()"
              :key="specIndex"
              :prop="spec.prop"
              :label="spec.label"
              width="120"
            />
            
            <el-table-column label="主图" width="100" align="center">
              <template #default="{ row }">
                <div class="image-upload-wrapper">
                  <el-upload
                    class="image-upload"
                    action="#"
                    :show-file-list="false"
                    :before-upload="(file) => handleImageUpload(file, row)"
                  >
                    <img v-if="row.mainImage" :src="row.mainImage" class="upload-image" />
                    <el-icon v-else class="upload-icon"><plus /></el-icon>
                  </el-upload>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column label="价格" width="120">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.price"
                  :min="0"
                  :precision="2"
                  :step="0.01"
                  controls-position="right"
                  style="width: 100px"
                />
              </template>
            </el-table-column>
            
            <el-table-column label="库存" width="120">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.stock"
                  :min="0"
                  controls-position="right"
                  style="width: 100px"
                />
              </template>
            </el-table-column>
            
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ row, $index }">
                <el-button type="danger" size="small" link @click="removeCombination($index)">
                  <el-icon><delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>

      <!-- 提交按钮 -->
      <el-form-item class="form-actions">
        <el-button type="primary" @click="handleSubmit">
          保存
        </el-button>
        <el-button @click="handleCancel">
          取消
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 批量设置价格弹窗 -->
    <el-dialog
      v-model="batchPriceDialog.visible"
      title="批量设置价格"
      width="400px"
    >
      <el-form>
        <el-form-item label="价格">
          <el-input-number
            v-model="batchPriceDialog.price"
            :min="0"
            :precision="2"
            :step="0.01"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchPriceDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="handleBatchSetPrice">确定</el-button>
      </template>
    </el-dialog>

    <!-- 批量设置库存弹窗 -->
    <el-dialog
      v-model="batchStockDialog.visible"
      title="批量设置库存"
      width="400px"
    >
      <el-form>
        <el-form-item label="库存">
          <el-input-number
            v-model="batchStockDialog.stock"
            :min="0"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchStockDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="handleBatchSetStock">确定</el-button>
      </template>
    </el-dialog>

    <!-- 批量更换主图弹窗 -->
    <el-dialog
      v-model="batchImageDialog.visible"
      title="批量更换主图"
      width="400px"
    >
      <el-upload
        class="batch-image-upload"
        action="#"
        :show-file-list="false"
        :before-upload="handleBatchImageUpload"
        drag
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          拖拽图片到此处或 <em>点击上传</em>
        </div>
      </el-upload>
      <template #footer>
        <el-button @click="batchImageDialog.visible = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Delete,
  UploadFilled,
} from '@element-plus/icons-vue'
import { getSkuDetail, saveSku, checkSkuCode as checkCodeApi } from '@/api/sku'
import { 
  generateCartesianProduct, 
  validateSpecGroups,
  generateSkuCodeSuggestion,
  calculateSuggestedPrice,
  debounce 
} from '@/utils/sku'

export default {
  name: 'SkuEdit',
  components: {
    Plus,
    Delete,
    UploadFilled,
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const skuFormRef = ref()
    const skuId = ref(route.query.id)
    
    // 表单数据
    const skuForm = reactive({
      productId: '',
      skuCode: '',
      skuName: '',
      status: 1,
      sort: 100,
      remark: '',
    })
    
    // 规格组
    const specGroups = ref([])
    
    // SKU组合
    const skuCombinations = ref([])
    
    // 选中的组合
    const selectedCombinations = ref([])
    
    // 商品列表
    const productList = ref([
      { id: 1, name: 'iPhone 15 Pro' },
      { id: 2, name: 'MacBook Air M2' },
      { id: 3, name: 'AirPods Pro' },
      { id: 4, name: 'iPad Air' },
      { id: 5, name: 'Apple Watch Series 9' },
    ])
    
    // 批量设置弹窗
    const batchPriceDialog = reactive({
      visible: false,
      price: 0,
    })
    
    const batchStockDialog = reactive({
      visible: false,
      stock: 0,
    })
    
    const batchImageDialog = reactive({
      visible: false,
    })
    
    // 表单验证规则
    const rules = {
      productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
      skuCode: [{ required: true, message: '请输入SKU编码', trigger: 'blur' }],
      skuName: [{ required: true, message: '请输入SKU名称', trigger: 'blur' }],
      status: [{ required: true, message: '请选择状态', trigger: 'change' }],
      sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
    }
    
    // 获取规格表头
    const getSpecHeaders = () => {
      return specGroups.value.map((group, index) => ({
        prop: `spec_${index}`,
        label: group.name,
      }))
    }
    
    // 添加规格组
    const addSpecGroup = () => {
      specGroups.value.push({
        name: '',
        values: [],
        newValue: '',
      })
    }
    
    // 删除规格组
    const removeSpecGroup = (index) => {
      ElMessageBox.confirm('删除规格组将会重新生成SKU组合，是否继续？', '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        specGroups.value.splice(index, 1)
        generateSkuCombinations()
      })
    }
    
    // 添加规格值
    const addSpecValue = (groupIndex) => {
      const group = specGroups.value[groupIndex]
      if (group.newValue.trim()) {
        group.values.push(group.newValue.trim())
        group.newValue = ''
        generateSkuCombinations()
      }
    }
    
    // 删除规格值
    const removeSpecValue = (groupIndex, valueIndex) => {
      specGroups.value[groupIndex].values.splice(valueIndex, 1)
      generateSkuCombinations()
    }
    
    // 生成SKU组合（笛卡尔积）
    const generateSkuCombinations = debounce(() => {
      const validGroups = specGroups.value.filter(group => 
        group.name.trim() && group.values.length > 0
      )
      
      if (validGroups.length === 0) {
        skuCombinations.value = []
        return
      }
      
      // 使用工具函数生成笛卡尔积
      const baseCombinations = generateCartesianProduct(validGroups)
      
      // 转换为表格需要的格式
      const combinations = baseCombinations.map((combination, index) => {
        const specData = {}
        Object.entries(combination).forEach(([groupName, value]) => {
          const groupIndex = specGroups.value.findIndex(g => g.name === groupName)
          if (groupIndex !== -1) {
            specData[`spec_${groupIndex}`] = value
          }
        })
        
        // 生成建议价格和SKU编码
        const suggestedPrice = calculateSuggestedPrice(combination, {
          basePrice: 100,
          // 可以根据规格设置价格规则
        })
        
        return {
          ...specData,
          price: suggestedPrice,
          stock: 0,
          mainImage: '',
          _key: `combination_${index}_${Date.now()}`,
        }
      })
      
      skuCombinations.value = combinations
    }, 300)
    
    // 选择变化
    const handleSelectionChange = (selection) => {
      selectedCombinations.value = selection
    }
    
    // 显示批量设置价格弹窗
    const showBatchPriceDialog = () => {
      if (selectedCombinations.value.length === 0) {
        ElMessage.warning('请先选择要设置的SKU组合')
        return
      }
      batchPriceDialog.visible = true
    }
    
    // 显示批量设置库存弹窗
    const showBatchStockDialog = () => {
      if (selectedCombinations.value.length === 0) {
        ElMessage.warning('请先选择要设置的SKU组合')
        return
      }
      batchStockDialog.visible = true
    }
    
    // 显示批量更换主图弹窗
    const showBatchImageDialog = () => {
      if (selectedCombinations.value.length === 0) {
        ElMessage.warning('请先选择要设置的SKU组合')
        return
      }
      batchImageDialog.visible = true
    }
    
    // 批量设置价格
    const handleBatchSetPrice = () => {
      selectedCombinations.value.forEach(item => {
        item.price = batchPriceDialog.price
      })
      batchPriceDialog.visible = false
      ElMessage.success('批量设置价格成功')
    }
    
    // 批量设置库存
    const handleBatchSetStock = () => {
      selectedCombinations.value.forEach(item => {
        item.stock = batchStockDialog.stock
      })
      batchStockDialog.visible = false
      ElMessage.success('批量设置库存成功')
    }
    
    // 图片上传
    const handleImageUpload = (file, row) => {
      // 模拟图片上传
      const reader = new FileReader()
      reader.onload = (e) => {
        row.mainImage = e.target.result
      }
      reader.readAsDataURL(file)
      return false // 阻止自动上传
    }
    
    // 批量图片上传
    const handleBatchImageUpload = (file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        selectedCombinations.value.forEach(item => {
          item.mainImage = e.target.result
        })
        batchImageDialog.visible = false
        ElMessage.success('批量更换主图成功')
      }
      reader.readAsDataURL(file)
      return false
    }
    
    // 删除组合
    const removeCombination = (index) => {
      skuCombinations.value.splice(index, 1)
    }
    
    // 检查SKU编码
    const checkSkuCode = async () => {
      if (!skuForm.skuCode) return
      
      try {
        const res = await checkCodeApi(skuForm.skuCode, skuId.value)
        if (res.code === 200 && !res.data.available) {
          ElMessage.error('SKU编码已存在')
          skuForm.skuCode = ''
        }
      } catch (error) {
        console.error('检查SKU编码失败:', error)
      }
    }
    
    // 商品变化
    const handleProductChange = (productId) => {
      const product = productList.value.find(p => p.id === productId)
      if (product && !skuForm.skuName) {
        skuForm.skuName = product.name
      }
    }
    
    // 提交表单
    const handleSubmit = async () => {
      try {
        await skuFormRef.value.validate()
        
        // 验证规格组
        const specValidation = validateSpecGroups(specGroups.value)
        if (!specValidation.valid) {
          ElMessage.error(specValidation.errors[0])
          return
        }
        
        // 验证SKU组合
        if (skuCombinations.value.length === 0) {
          ElMessage.error('请生成SKU组合')
          return
        }
        
        for (const combination of skuCombinations.value) {
          if (!combination.price || combination.price <= 0) {
            ElMessage.error('所有SKU组合的价格必须大于0')
            return
          }
          if (combination.stock === undefined || combination.stock < 0) {
            ElMessage.error('所有SKU组合的库存不能为负数')
            return
          }
        }
        
        // 构建提交数据
        const submitData = {
          ...skuForm,
          id: skuId.value,
          specifications: specGroups.value.map(group => ({
            groupName: group.name,
            groupValues: group.values,
          })),
          skuCombinations: skuCombinations.value,
        }
        
        const res = await saveSku(submitData)
        if (res.code === 200) {
          ElMessage.success(skuId.value ? '更新成功' : '创建成功')
          router.push('/vab/sku-list')
        } else if (res.code === 400) {
          ElMessage.error(res.message)
        }
      } catch (error) {
        console.error('提交失败:', error)
        ElMessage.error('提交失败')
      }
    }
    
    // 取消
    const handleCancel = () => {
      router.push('/vab/sku-list')
    }
    
    // 加载详情
    const loadDetail = async () => {
      if (!skuId.value) return
      
      try {
        const res = await getSkuDetail(skuId.value)
        if (res.code === 200) {
          const data = res.data
          Object.assign(skuForm, {
            productId: data.productId,
            skuCode: data.skuCode,
            skuName: data.skuName,
            status: data.status,
            sort: data.sort,
            remark: data.remark,
          })
          
          // 加载规格组
          if (data.specifications) {
            specGroups.value = data.specifications.map(spec => ({
              name: spec.groupName,
              values: spec.groupValues || [],
              newValue: '',
            }))
          }
          
          // 加载SKU组合
          if (data.skuCombinations) {
            skuCombinations.value = data.skuCombinations
          }
        }
      } catch (error) {
        ElMessage.error('加载详情失败')
      }
    }
    
    // 重置表单
    const resetForm = () => {
      Object.assign(skuForm, {
        productId: '',
        skuCode: '',
        skuName: '',
        status: 1,
        sort: 0,
        remark: '',
      })
      specGroups.value = []
      skuCombinations.value = []
      selectedCombinations.value = []
    }
    
    onMounted(() => {
      if (skuId.value) {
        loadDetail()
      } else {
        resetForm()
      }
    })
    
    return {
      skuFormRef,
      skuId,
      skuForm,
      specGroups,
      skuCombinations,
      selectedCombinations,
      productList,
      batchPriceDialog,
      batchStockDialog,
      batchImageDialog,
      rules,
      getSpecHeaders,
      addSpecGroup,
      removeSpecGroup,
      addSpecValue,
      removeSpecValue,
      handleSelectionChange,
      showBatchPriceDialog,
      showBatchStockDialog,
      showBatchImageDialog,
      handleBatchSetPrice,
      handleBatchSetStock,
      handleImageUpload,
      handleBatchImageUpload,
      removeCombination,
      checkSkuCode,
      handleProductChange,
      handleSubmit,
      handleCancel,
      resetForm,
    }
  },
}
</script>

<style lang="scss" scoped>
.sku-edit-container {
  padding: 20px;
}

.form-card {
  margin-bottom: 20px;
  
  :deep(.el-card__header) {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.spec-groups {
  .spec-group {
    margin-bottom: 20px;
    padding: 15px;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  .spec-group-header {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    
    .group-name-input {
      width: 200px;
      margin-right: 15px;
    }
  }
  
  .spec-values {
    .spec-value-input {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
    }
    
    .spec-value-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  }
}

.empty-spec {
  padding: 40px 0;
}

.batch-actions {
  display: flex;
  gap: 10px;
}

.empty-combinations {
  padding: 40px 0;
}

.sku-combinations {
  .image-upload-wrapper {
    display: flex;
    justify-content: center;
  }
  
  .image-upload {
    width: 60px;
    height: 60px;
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    
    &:hover {
      border-color: #409eff;
    }
    
    .upload-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .upload-icon {
      font-size: 20px;
      color: #8c939d;
      width: 100%;
      height: 100%;
      text-align: center;
      line-height: 60px;
    }
  }
}

.form-actions {
  margin-top: 20px;
  text-align: center;
}

.batch-image-upload {
  :deep(.el-upload-dragger) {
    width: 360px;
    height: 180px;
  }
}
</style>