<template>
  <div class="list">
    <el-date-picker
      v-model="dateValue"
      v-if="isDate"
      type="daterange"
      unlink-panels
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      value-format="yyyy-MM-dd"
      :editable="false"
      :picker-options="picker"
      :clearable="clearable"
      :readonly="readonly"
      @change="sendEvent"
    />

    <el-input
      v-for="(item, index) in inputGroup"
      :key="item.label"
      v-model="item.value"
      type="text"
      :placeholder="item.label"
      @keyup.enter.native="sendEvent"
    />

    <el-select
      v-for="(item, index) in selectGroup"
      :key="index"
      v-model="item.value"
      clearable
      style="width: 100%;"
      :placeholder="item.label"
      @change="sendEvent"
    >
      <el-option
        v-for="(option, index) in item.list"
        :key="option.label"
        :label="option.label"
        :value="option.value"
      />
    </el-select>

    <org-select v-if="isOrg" @clearInput="orgClear" @clickLine="orgClick" />
    <el-button v-if="isSearch" type="primary" icon="el-icon-search" :class="{ 'margin-right-10': isSearch && !isAdd }" @click="clickSearch">搜索</el-button>

    <el-button type="primary" icon="el-icon-plus" :class="{ 'margin-right-10': isSearch && isAdd }" v-if="isAdd" @click="sendEvent('add')">添加</el-button>

    <span class="input-btn"><slot name="inputBtn" /></span>
  </div>
</template>

<script>
import _ from 'lodash'
import OrgSelect from '@/components/OrgSelect'

import { pickerOptions } from '@/utils/picker-options'
import { isObj } from '@/utils/validate'
export default {
  name: 'InputArea',
  components: {
    OrgSelect,
  },
  props: {
    input: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      dateValue: [],
      inputGroup: [],
      selectGroup: [],
      isOrg: false,
      isDate: false,
      orgId: 0,
      clearable: true,
      isSearch: true,
      isAdd: true,
      readonly: false,
    }
  },
  computed: {
    picker: () => pickerOptions()
  },
  watch: {
    'input.dateValue': {
      immediate: true,
      handler(newVal) {
        this.dateValue = newVal
      }
    },
    'input.input': {
      immediate: true,
      deep: true,
      handler(newVal) {
        this.inputGroup = this.input.input.map(item => {
          if (isObj(item)) {
            return {
              label: item.label,
              value: item.value
            }
          } else {
            return {
              label: item,
              value: ''
            }
          }
        })
        // console.log('this.inputGroup', this.inputGroup)
      }
    }
  },
  mounted() {
    const whiteList = ['inputGroup', 'selectGroup', 'orgId']
    for (const key in this.input) {
      if (this.$data.hasOwnProperty(key) && whiteList.includes(key) === false) {
        this.$data[key] = this.input[key]
      }
    }
    if (this.input.hasOwnProperty('input')) {
      this.inputGroup = this.input.input.map(item => {
        return {
          label: item,
          value: ''
        }
      })
    }
    if (this.input.hasOwnProperty('select')) {
      this.selectGroup = this.input.select.map(item => {
        return {
          ...item,
          value: ''
        }
      })
    }
  },
  methods: {
    sendEvent(clickType) {
      let value = {
        input: this.inputGroup,
        select: this.selectGroup,
        orgId: this.orgId,
        date: {
          begin: this.dateValue && this.dateValue.length > 0 ? this.dateValue[0] + ' 00:00:00' : null,
          end: this.dateValue && this.dateValue.length > 0 ? this.dateValue[1] + ' 23:59:59' : null
        }
      }
      if (this.isAdd && clickType === 'add') value = 'add'
      this.$emit('input', value)
    },
    orgClear() {
      this.orgId = 0
      this.sendEvent()
    },
    orgClick(row) {
      this.orgId = row.id
      this.sendEvent()
    },
    clickSearch: _.debounce(
      function() {
        this.sendEvent()
      },
      1000,
      {
        leading: true,
        trailing: false
      }
    )
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-date-editor {
	margin-right: 10px;
}
.list {
	display: flex;
	flex-wrap: wrap;
	> * {
		margin-bottom: 10px;
		&:not(.el-button):not(.el-date-editor):not(.input-btn) {
			width: 220px !important;
			margin-right: 10px;
		}
	}
}
.margin-right-10 {
	margin-right: 10px;
}
</style>
