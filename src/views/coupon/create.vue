<template>
  <div class="coupon-create-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>新增优惠券</span>
          <el-button @click="handleBack" icon="ArrowLeft">返回列表</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        v-loading="loading"
      >
        <el-form-item label="优惠券名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入优惠券名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="优惠券类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择优惠券类型">
            <el-option label="满减券" value="满减券" />
            <el-option label="折扣券" value="折扣券" />
            <el-option label="无门槛券" value="无门槛券" />
          </el-select>
        </el-form-item>

        <el-form-item label="优惠内容" prop="discountValue">
          <div class="discount-input-group">
            <el-input-number
              v-if="formData.type === '折扣券'"
              v-model="formData.discountValue"
              :min="0.1"
              :max="9.9"
              :step="0.1"
              :precision="1"
              placeholder="折扣"
            />
            <el-input-number
              v-else
              v-model="formData.discountValue"
              :min="0"
              :step="1"
              :precision="2"
              placeholder="金额"
            />
            <span class="discount-unit">{{ formData.type === '折扣券' ? '折' : '元' }}</span>
          </div>
        </el-form-item>

        <el-form-item label="门槛金额" prop="minAmount" v-if="formData.type !== '无门槛券'">
          <el-input-number
            v-model="formData.minAmount"
            :min="0"
            :step="1"
            :precision="2"
            placeholder="请输入门槛金额"
          />
          <span class="form-tips">元，0表示无门槛</span>
        </el-form-item>

        <el-form-item label="发放数量" prop="totalCount">
          <el-input-number
            v-model="formData.totalCount"
            :min="1"
            :step="1"
            placeholder="请输入发放数量"
          />
          <span class="form-tips">张</span>
        </el-form-item>

        <el-form-item label="每人限领" prop="limitPerUser">
          <el-input-number
            v-model="formData.limitPerUser"
            :min="1"
            :step="1"
            placeholder="请输入每人限领数量"
          />
          <span class="form-tips">张，1表示不限领</span>
        </el-form-item>

        <el-form-item label="有效期类型" prop="validityType">
          <el-radio-group v-model="formData.validityType">
            <el-radio label="fixed">固定时间</el-radio>
            <el-radio label="days">领取后生效</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          label="有效期"
          prop="validityPeriod"
          v-if="formData.validityType === 'fixed'"
        >
          <el-date-picker
            v-model="formData.validityPeriod"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item
          label="有效天数"
          prop="validDays"
          v-if="formData.validityType === 'days'"
        >
          <el-input-number
            v-model="formData.validDays"
            :min="1"
            :step="1"
            placeholder="请输入有效天数"
          />
          <span class="form-tips">天</span>
        </el-form-item>

        <el-form-item label="适用商品" prop="applicableProducts">
          <el-select
            v-model="formData.applicableProducts"
            multiple
            placeholder="请选择适用商品"
          >
            <el-option label="全部商品" value="all" />
            <el-option label="指定商品" value="specific" />
            <el-option label="指定分类" value="category" />
          </el-select>
        </el-form-item>

        <el-form-item label="使用说明" prop="usageInstructions">
          <el-input
            v-model="formData.usageInstructions"
            type="textarea"
            :rows="3"
            placeholder="请输入使用说明"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            保存
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const formRef = ref()
const loading = ref(false)
const submitLoading = ref(false)

// 表单数据
const formData = reactive({
  name: '',
  type: '满减券',
  discountValue: 10,
  minAmount: 0,
  totalCount: 100,
  limitPerUser: 1,
  validityType: 'fixed',
  validityPeriod: [],
  validDays: 30,
  applicableProducts: ['all'],
  usageInstructions: '',
  remarks: ''
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择优惠券类型', trigger: 'change' }
  ],
  discountValue: [
    { required: true, message: '请输入优惠内容', trigger: 'blur' }
  ],
  totalCount: [
    { required: true, message: '请输入发放数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '发放数量必须大于0', trigger: 'blur' }
  ],
  limitPerUser: [
    { required: true, message: '请输入每人限领数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '每人限领数量必须大于0', trigger: 'blur' }
  ],
  validityPeriod: [
    { required: true, message: '请选择有效期', trigger: 'change' }
  ],
  validDays: [
    { required: true, message: '请输入有效天数', trigger: 'blur' },
    { type: 'number', min: 1, message: '有效天数必须大于0', trigger: 'blur' }
  ]
}

// 方法
const handleBack = () => {
  router.push('/coupon/index')
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitLoading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('优惠券创建成功')
    router.push('/coupon/index')
  } catch (error) {
    if (error !== false) {
      ElMessage.error('表单验证失败，请检查输入')
    }
  } finally {
    submitLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.coupon-create-container {
  padding: 20px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .discount-input-group {
    display: flex;
    align-items: center;
    gap: 10px;
    
    .discount-unit {
      color: #909399;
      font-size: 14px;
    }
  }
  
  .form-tips {
    margin-left: 10px;
    color: #909399;
    font-size: 12px;
  }
  
  :deep(.el-input-number) {
    width: 120px;
  }
  
  :deep(.el-date-editor) {
    width: 100%;
  }
}
</style>