<template>
  <div>
    <input-area v-if="inputShow" id="input" v-bind="$attrs" v-on="$listeners"><slot slot="inputBtn" name="inputArea" /></input-area>

    <el-table
      ref="table"
      :key="tableKey"
      :border="border"
      :lazy="lazy"
      :load="load"
      :tree-props="treeProps"
      :row-key="rowKey"
      :height="tableHeight"
      :data="tableData"
      :row-class-name="rowClass"
      :cell-class-name="cellClass"
      :header-cell-style="table.headerCellStyle ? table.headerCellStyle : null"
      @sort-change="sortChange"
      @filter-change="filterChange"
      @selection-change="selectionChange"
    >
      <el-table-column v-if="isSelect" type="selection" width="40" />
      <el-table-column
        v-for="(item, index) in tableColumn"
        :key="index"
        :show-overflow-tooltip="true"
        :sortable="item.notSort ? false : 'custom'"
        :min-width="width"
        :column-key="item.field"
        :prop="item.field"
        :filters="item.filters"
        :filter-multiple="false"
        :fixed="item.fixed ? 'right' : false"
        :width="item.width ? item.width : item.field === 'index' && !lazy ? 65 : 0"
      >
        <template slot="header" slot-scope="scope">
          <filter-area
            v-if="item.field === 'index'"
            :list="filterColumn"
            @clickIcon="tableKey = 1"
            @input="filterAreaInput"
            @save="filterAreaSave"
            @open="filterAreaOpen"
            @rest="filterAreaRest"
          />
          <span v-else>{{ item.label }}</span>
        </template>
        <template slot-scope="scope">
          <!-- <slot :name="item.field" :row="scope.row">{{ scope.row[item.field] }}</slot> -->
          <slot :name="item.field" :row="scope.row">{{ scope.row[item.field] }}</slot>
        </template>
      </el-table-column>
      <el-table-column v-if="btn.length > 0" label="操作" :fixed="fixed ? 'right' : false" :width="opWidth || operating">
        <template slot-scope="scope">
          <slot name="btnArea" :row="scope.row">
            <btn-area :btn="btn" @clickBtn="clickOpBtn($event, scope.$index, scope.row)" />
          </slot>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-if="isPagination"
      background
      style="margin-top: 10px;"
      layout="total, prev, pager, next, jumper"
      :current-page="currentPage"
      :page-size="20"
      :total="Number(table.total)"
      @current-change="currentChange"
    />
  </div>
</template>

<script>
let __filter = []
import FilterArea from './FilterArea'
import InputArea from './InputArea'
import resize from 'element-resize-detector'
import { tHeight } from '@/utils/table-height'
import _ from 'lodash'
export default {
  name: 'ListArea',
  components: {
    FilterArea,
    InputArea
  },
  inheritAttrs: false,
  props: {
    table: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      tableHeight: 100,
      currentPage: 1,
      lazy: false,
      tableKey: 0,
      treeProps: {
        children: 'children',
        hasChildren: 'hasChildren'
      },
      rowKey: 'id',
      tableData: [],
      rowClass: '',
      cellClass: 'cell-class',
      isSelect: false,
      filterColumn: [], // 筛选
      tableColumn: [], // 表格
      column: [],
      fixed: false,
      opWidth: '',
      btn: ['编辑'],
      // btn: ['编辑', '删除'],
      width: 0,
      isTime: true,
      isPagination: true,
      border: true
    }
  },
  computed: {
    operating() {
      return this.btn.length > 1 ? 60 + 30 * (this.btn.length - 1) : 50
    },
    inputShow() {
      return this.$attrs.input.hasOwnProperty('show') ? this.$attrs.input.show : true
    }
  },
  watch: {
    'table.tableData': {
      immediate: true,
      handler(newVal) {
        this.tableData = newVal.map((item, index) => {
          return {
            ...item,
            index: index + 1
          }
        })
      }
    },
	'table.btn':{
		immediate: true,
		handler(newVal){
			if(newVal){
				this.btn = newVal;
			}
		}
	}
  },
  created() {
    const whiteList = ['tableKey', 'filterColumn', 'tableHeight', 'currentPage', 'border']
    for (const key in this.table) {
      if (this.$data.hasOwnProperty(key) && whiteList.includes(key) === false) {
        this.$data[key] = this.table[key]
      }
    }
    const list = this.getColumn()
    const value = this.getSession()
    this.tableColumn = value ? value.filter(item => item.switch) : list // 保留只开启开关的列
    this.tableColumn.unshift({ label: '序号', field: 'index', notSort: true })
    console.log(this.tableColumn);
  },
  mounted() {
    if (this.inputShow) {
      resize().listenTo(document.getElementById('input'), ele => {
        this.$nextTick(() => {
          this.tableHeight = this.isPagination ? tHeight(0, ele.offsetHeight + 10) : tHeight(-2, ele.offsetHeight)
        })
      })
    } else {
      this.$nextTick(() => {
        this.tableHeight = tHeight()
      })
    }
  },
  activated() {
    this.getColumn()
  },
  methods: {
    load(tree, treeNode, resolve) {
      this.table.lazyFun(tree).then(res => {
        res.forEach((item, index) => (item.index = index + 1))
        resolve(res)
      })
    },
    currentChange(val) {
      this.currentPage = val
      this.$emit('table', {
        type: 'pagination',
        data: val
      })
    },
    sortChange(column) {
      this.$emit('table', {
        type: 'sort',
        data: column
      })
    },
    filterChange(filter) {
      this.$emit('table', {
        type: 'filter',
        data: filter
      })
    },
    selectionChange(data) {
      this.$emit('table', {
        type: 'select',
        data
      })
    },
    clickOpBtn(type, index, data) {
      this.$emit('table', {
        type: 'btn',
        data: { type, index, data }
      })
    },
    filterAreaInput(data) {
      for (const item of data.list) {
        item.show = true
        if (!item.label.includes(data.value)) item.show = false
      }
      this.filterColumn = data.list
    },
    filterAreaSave(data) {
      this.tableKey = 0
      this.filterColumn = data.filterColumn
      this.tableColumn = data.tableColumn
      this.tableColumn.unshift({ label: '序号', field: 'index', notSort: true })
    },
    filterAreaRest() {
      this.filterColumn = _.cloneDeep(__filter)
    },
    filterAreaOpen() {
      const value = this.getSession()
      if (value) {
        value.forEach(item => (item.show = true))
        this.filterColumn = _.cloneDeep(value)
      } else {
        this.filterColumn = _.cloneDeep(__filter)
      }
    },
    getSession() {
      const value = sessionStorage.getItem(this.$route.path)
      return value === '[]' || value === null ? false : JSON.parse(value)
    },
    getColumn() {
      const time = [
        {
          label: '创建人',
          field: 'createBy',
          notSort: true
        },
        {
          label: '更新人',
          field: 'updateBy',
          notSort: true
        },
        {
          label: '创建时间',
          field: 'createTime',
          notSort: true
        },
        {
          label: '更新时间',
          field: 'updateTime',
          notSort: true
        }
      ]
      if (this.isTime) this.column = this.column.concat(time)
      const list = this.column.map(item => {
        return {
          ...item,
          switch: true, // 用于开关
          show: true // 表格列显示/隐藏
        }
      })
      // 组织为英为拓显示流水号
      list.filter((item, index) => {
        if (item.field == 'schedule_pipeline_no') {
          if (!item.isShow) {
            list.splice(index, 1)
          }
        }
      })
      __filter = list.filter(item => item.field !== 'index') // 排除序号
      return list
    },
    /**
		 * 懒加载更新下级
		 * @param {Object} id 当前的id
		 * @param {Object} data 下级数据
		 */
    resetChild(id, data) {
      data.forEach((item, index) => (item.index = index + 1))
      this.$set(this.$refs.table.store.states.lazyTreeNodeMap, id, data)
    }
  }
}
</script>

<style scoped>
::v-deep .el-button--text {
	padding: 0;
}
</style>
