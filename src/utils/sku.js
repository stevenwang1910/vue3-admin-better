/**
 * SKU工具函数
 */

/**
 * 生成规格组合的笛卡尔积
 * @param {Array} specGroups - 规格组数组
 * @returns {Array} 规格组合数组
 */
export function generateCartesianProduct(specGroups) {
  const validGroups = specGroups.filter(group => 
    group.name.trim() && group.values.length > 0
  )
  
  if (validGroups.length === 0) {
    return []
  }
  
  const result = []
  
  function generate(current, index) {
    if (index === validGroups.length) {
      result.push({ ...current })
      return
    }
    
    const group = validGroups[index]
    for (const value of group.values) {
      generate({
        ...current,
        [group.name]: value,
      }, index + 1)
    }
  }
  
  generate({}, 0)
  return result
}

/**
 * 验证SKU编码格式
 * @param {string} code - SKU编码
 * @returns {boolean} 是否有效
 */
export function validateSkuCode(code) {
  if (!code || typeof code !== 'string') {
    return false
  }
  
  // SKU编码规则：字母、数字、下划线、中划线，长度1-50
  const skuCodePattern = /^[A-Za-z0-9_-]{1,50}$/
  return skuCodePattern.test(code)
}

/**
 * 生成SKU编码建议
 * @param {string} productName - 商品名称
 * @param {Object} specCombination - 规格组合
 * @returns {string} SKU编码建议
 */
export function generateSkuCodeSuggestion(productName, specCombination) {
  if (!productName) return ''
  
  // 取商品名称的首字母
  const productPrefix = productName
    .split('')
    .filter(char => /[A-Za-z]/.test(char))
    .slice(0, 3)
    .join('')
    .toUpperCase()
  
  // 取规格值的缩写
  const specSuffix = Object.values(specCombination || {})
    .map(value => {
      if (typeof value === 'string') {
        return value
          .split('')
          .filter(char => /[A-Za-z0-9]/.test(char))
          .slice(0, 2)
          .join('')
          .toUpperCase()
      }
      return String(value).slice(0, 2)
    })
    .join('-')
  
  const timestamp = Date.now().toString().slice(-4)
  
  return `${productPrefix}-${specSuffix || 'DEFAULT'}-${timestamp}`
}

/**
 * 计算规格组合的价格建议
 * @param {Array} baseSpecs - 基础规格
 * @param {Object} priceRules - 价格规则
 * @returns {number} 建议价格
 */
export function calculateSuggestedPrice(baseSpecs, priceRules = {}) {
  let basePrice = priceRules.basePrice || 100
  
  // 根据规格调整价格
  if (baseSpecs) {
    Object.entries(baseSpecs).forEach(([key, value]) => {
      const rule = priceRules[key]
      if (rule && rule[value]) {
        basePrice += rule[value]
      }
    })
  }
  
  return Math.max(0, Math.round(basePrice * 100) / 100)
}

/**
 * 验证规格数据完整性
 * @param {Array} specGroups - 规格组
 * @returns {Object} 验证结果
 */
export function validateSpecGroups(specGroups) {
  const errors = []
  
  if (!specGroups || specGroups.length === 0) {
    errors.push('请至少添加一个规格组')
    return { valid: false, errors }
  }
  
  specGroups.forEach((group, index) => {
    if (!group.name || !group.name.trim()) {
      errors.push(`第${index + 1}个规格组名称不能为空`)
    }
    
    if (!group.values || group.values.length === 0) {
      errors.push(`规格组 "${group.name || index + 1}" 至少需要添加一个规格值`)
    }
    
    group.values.forEach((value, valueIndex) => {
      if (!value || !value.trim()) {
        errors.push(`规格组 "${group.name}" 的第${valueIndex + 1}个规格值不能为空`)
      }
    })
  })
  
  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * 格式化规格显示
 * @param {Object} specifications - 规格对象
 * @returns {string} 格式化后的规格字符串
 */
export function formatSpecifications(specifications) {
  if (!specifications || specifications.length === 0) {
    return '无规格'
  }
  
  return specifications
    .map(spec => `${spec.groupName}: ${spec.groupValues.join(', ')}`)
    .join(' | ')
}

/**
 * 生成SKU组合的唯一标识
 * @param {Object} combination - 规格组合
 * @returns {string} 唯一标识
 */
export function generateCombinationKey(combination) {
  const specStr = Object.entries(combination)
    .filter(([key]) => key.startsWith('spec_'))
    .map(([key, value]) => `${key}:${value}`)
    .join('|')
  
  return btoa(specStr).slice(0, 16)
}

/**
 * 防抖函数
 * @param {Function} func - 要执行的函数
 * @param {number} wait - 等待时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * 节流函数
 * @param {Function} func - 要执行的函数
 * @param {number} limit - 限制时间（毫秒）
 * @returns {Function} 节流后的函数
 */
export function throttle(func, limit) {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}