<template>
	<el-dialog :width="width + 'px'" :append-to-body="toBody" :visible.sync="isShow" @closed="closeDialog">
		<title-area slot="title" :title="title"></title-area>

		<div class="dialog-box">
			<el-tree ref="tree" class="dialog-nav" lazy highlight-current :props="treeProps" :load="loadNode" :indent="8" v-if="treeShow" @node-click="nodeClick"></el-tree>

			<div :style="{ width: treeShow ? 'calc(100% - 130px)' : '100%' }">
				<div class="display-align-center">
					<el-date-picker
						type="daterange"
						unlink-panels
						range-separator="至"
						start-placeholder="开始日期"
						end-placeholder="结束日期"
						value-format="yyyy-MM-dd"
						v-model="dateValue"
						:editable="false"
						:picker-options="picker"
						:clearable="true"
						:readonly="false"
						@change="sendEvent"
					></el-date-picker>
					<el-button type="primary" icon="el-icon-search" @click="sendEvent">搜索</el-button>
				</div>

				<el-table
					border
					max-height="420"
					highlight-current-row
					style="margin: 10px 0;"
					cell-class-name="cell-class"
					:row-class-name="isSelectShow ? '' : 'pointer'"
					:row-key="rowKey"
					:lazy="lazy"
					:data="tableData"
					:load="load"
					:tree-props="{ children: children, hasChildren: hasChildren }"
					@row-click="handleRowClick"
					@selection-change="handleSelectionChange"
					@select='onTableSelect'
					@select-all="selectAll"
				>
					<el-table-column type="selection" width="40" v-if="isSelectShow"></el-table-column>
					<el-table-column type="index" label="序号" width="50" v-if="!lazy"></el-table-column>
					<el-table-column v-for="(value, key, index) in labelData" :key="index" :prop="key" :label="value" :show-overflow-tooltip="true">
						<template slot-scope="scope">
							<slot :name="key" :row="scope.row">
								<span>{{ scope.row[key] }}</span>
							</slot>
						</template>
					</el-table-column>
					<el-table-column label="操作" :width="operating" v-if="btn.length > 0">
						<template slot-scope="scope">
							<btn-area :btn="btn" @clickBtn="clickOpBtn($event, scope.$index, scope.row)"></btn-area>
						</template>
					</el-table-column>
				</el-table>

				<el-pagination
					background
					@current-change="currentChange"
					:current-page="currentPage"
					:page-size="20"
					layout="total, prev, pager, next, jumper"
					:total="total"
				></el-pagination>
			</div>
		</div>

		<div slot="footer" v-if="isSelectShow">
			<el-button @click="selectCancel">取消</el-button>
			<el-button type="primary" @click="affirmance">确认打印</el-button>
		</div>
	</el-dialog>
</template>

<script>
import { pickerOptions } from '@/utils/picker-options';
export default {
	name: 'PopupTable',
	props: {
		// 是否懒加载表格
		lazy: {
			type: Boolean,
			default: true
		},
		// 懒加载回调
		lazyFun: {
			type: Function,
			default: null
		},
		// 对标tree-props的children
		children: {
			type: String,
			default: 'children'
		},
		// 对标tree-props的hasChildren
		hasChildren: {
			type: String,
			default: 'hasChildren'
		},
		// row-key懒加载的key
		rowKey: {
			type: String,
			default: 'id'
		},
		// 表格数据
		tableData: {
			type: Array,
			required: true
		},
		// 总数
		total: {
			type: Number,
			default: 0
		},
		// 渲染el-table-column
		labelData: {
			type: Object,
			default() {
				return {};
			}
		},
		// 弹窗宽度
		width: {
			type: Number,
			default: 800
		},
		// 弹窗标题
		title: {
			type: String,
			default: ''
		},
		// 搜索框提示语
		placeholder: {
			type: String,
			default: ''
		},
		// 是否插到body下
		toBody: {
			type: Boolean,
			default: false
		},
		// 多个搜索框
		searchArr: {
			type: Array,
			default() {
				return [];
			}
		},
		// 操作栏
		btn: {
			type: Array,
			default() {
				return [];
			}
		},
		// tree props
		treeProps: {
			type: Object,
			default() {
				return {
					label: 'name',
					isLeaf: 'leaf'
				};
			}
		},
		// 加载tree
		loadNodeFun: {
			type: Function,
			default: null
		},
		// 是否显示tree
		treeShow: {
			type: Boolean,
			default: false
		},
		// 是否多选
		isSelect: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			searchVal: '',
			currentPage: 1,
			isShow: false,
			searchList: [],
			selectData: [],
			selectAllData: [],
			isSelectShow: false,
			dateValue: [],
		};
	},
	computed: {
		operating() {
			return this.btn.length > 1 ? 60 + 30 * (this.btn.length - 1) : 50;
		},
		picker: () => pickerOptions(),
		
	},
	watch: {
		searchArr: {
			immediate: true,
			handler(newVal) {
				this.searchList = newVal.map((item, index) => {
					return {
						index: index,
						value: '',
						placeholder: item
					};
				});
			}
		},
		isSelect: {
			immediate: true,
			handler(newVal) {
				this.$nextTick(() => {
					this.isSelectShow = newVal;
				});
			}
		},
		'input.dateValue': {
			immediate: true,
			handler(newVal) {
				this.dateValue = newVal;
			}
		}
	},
	methods: {
		searchInput(index, value) {
			if (this.searchList.length > 0 && value) this.searchList[index].value = value;
			const data = this.searchList.length > 0 ? this.searchList : this.searchVal;
			this.$emit('searchConfirm', data);
		},
		load(tree, treeNode, resolve) {
			this.lazyFun(tree).then(res => {
				resolve(res);
			});
		},
		handleRowClick(row) {
			if (this.isSelectShow) return;
			this.$emit('rowClick', row);
		},
		currentChange(val) {
			this.currentPage = val;
			this.$emit('currentChange', {
				currentPage: val,
				searchVal: this.searchList.length > 0 ? this.searchList : this.searchVal
			});
		},
		show() {
			this.currentPage = 1;
			this.isShow = true;
		},
		close() {
			this.isShow = false;
		},
		closeDialog() {
			if (this.searchList.length > 0) {
				for (let item of this.searchList) {
					item.value = '';
				}
			} else {
				this.searchVal = '';
			}
		},
		clickOpBtn(type, index, data) {
			this.$emit('clickOp', {
				type: type,
				index: index,
				data: data
			});
		},
		nodeClick(row) {
			this.$emit('treeRowClick', row);
		},
		loadNode(node, resolve) {
			this.loadNodeFun(node).then(res => {
				resolve(res);
			});
		},
		handleSelectionChange(data) {
			this.selectData = data;
			this.selectAllData = this.selectAllData.concat(this.selectData);
			var obj = {};
			this.selectAllData = this.selectAllData.reduce(function (item, next) {
				obj[next.id] ? '' : obj[next.id] = true && item.push(next);
				return item;
			}, []);

		},
		onTableSelect(rows, row) {
			// true就是选中，0或者false是取消选中
			if(rows.length && rows.indexOf(row) !== -1) {
				this.selectAllData = this.selectAllData.concat(rows);
				var obj = {};
				this.selectAllData = this.selectAllData.reduce(function (item, next) {
					obj[next.id] ? '' : obj[next.id] = true && item.push(next);
					return item;
				}, []);
			} else {
				this.selectAllData = this.selectAllData.reduce(function (item, next) {
					if(item.id === row.id){
						this.selectAllData.splice(item,1);
					}
					return item;
				}, []);
			}
		},
		selectAll(data) {
			if(data.length > 0) {
				this.selectData = data;
				this.selectAllData = this.selectAllData.concat(this.selectData);
				var obj = {};
				this.selectAllData = this.selectAllData.reduce(function (item, next) {
					obj[next.id] ? '' : obj[next.id] = true && item.push(next);
					return item;
				}, []);
			} else {
				this.selectAllData = this.selectAllData.filter(item => !this.tableData.some(ele=>ele.id===item.id));
			}
		},
		affirmance() {
			this.$emit('selectConfirm', this.selectAllData);
		},
		selectCancel() {
			this.close();
		},
		sendEvent(clickType) {
			let value = {
				input: this.inputGroup,
				select: this.selectGroup,
				orgId: this.orgId,
				date: {
					begin: this.dateValue && this.dateValue.length > 0 ? this.dateValue[0] + ' 00:00:00' : null,
					end: this.dateValue && this.dateValue.length > 0 ? this.dateValue[1] + ' 23:59:59' : null
				}
			};
			if (this.isAdd && clickType === 'add') value = 'add';
			this.$emit('searchConfirm', value.date);
		},
	}
};
</script>

<style scoped lang="scss">
::v-deep .el-dialog__body {
	padding-bottom: 20px;
}
::v-deep .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
	color: #1890ff;
	background-color: #f6f8fa;
}
::v-deep .el-tree-node__content {
	height: 35px;
	box-sizing: border-box;
}
.dialog-box {
	display: flex;
	justify-content: space-between;
	.dialog-nav {
		width: 150px;
		border: 1px solid #dfe6ec;
		border-radius: 3px;
	}
}
</style>
