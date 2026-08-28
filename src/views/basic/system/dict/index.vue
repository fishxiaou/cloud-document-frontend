<template>
	<div>
		<list-area ref="listTable" :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #dictType="typeSlotProps">
				<div>{{ typeSlotProps.row.dictType | typeChange }}</div>
			</template>
			<template #valueType="valueTypeSlotProps">
				<div>{{ valueTypeSlotProps.row.valueType | valChange }}</div>
			</template>
		</list-area>

		<el-dialog width="640px" :visible.sync="visibleDialog" @closed="closeDialog">
            <title-area slot="title" :title="title"></title-area>
			<el-form ref="form" class="inline-form" label-position="top" :model="formInfo" :rules="formRules">
				<el-form-item>
                    <el-form-item label="编码" prop="dictCode">
                        <el-input type="text" placeholder="请输入编码" v-model="formInfo.dictCode"></el-input>
                    </el-form-item>
                    <el-form-item label="名称" prop="dictName">
                        <el-input type="text" placeholder="请输入名称" v-model="formInfo.dictName" />
                    </el-form-item>
                </el-form-item>
                <el-form-item>
                    <el-form-item label="节点类型" v-if="formInfo.id">
                        <el-input type="text" class="input_not-modify" :readonly="true" :value="formInfo.dictType == 0 ? '类别节点' : '值节点'"></el-input>
                    </el-form-item>
                    <el-form-item label="节点类型" v-else>
                        <el-select style="width: 100%;" v-model="typeVal">
                            <el-option v-for="item in typeArr" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                    </el-form-item>

                    <el-form-item label="值类型">
                        <el-select style="width: 100%;" v-model="valueTypeVal">
                            <el-option v-for="item in valueTypeArr" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                    </el-form-item>
                </el-form-item>
                <el-form-item>
                    <el-form-item label="值" prop="dictValue">
                        <el-input type="text" placeholder="请输入值" v-model="formInfo.dictValue"></el-input>
                    </el-form-item>
                </el-form-item>
				<el-form-item label="备注" prop="note">
				    <el-input type="textarea" placeholder="请输入备注" v-model="formInfo.note" />
				</el-form-item>
                <el-form-item v-show="formInfo.id">
                    <el-form-item label="创建人">
                        <el-input type="text" placeholder="系统自动生成" :value="nonFormInfo.createBy" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="创建时间">
                        <el-input type="text" placeholder="系统自动生成" :value="nonFormInfo.createTime" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item v-show="formInfo.id">
                    <el-form-item label="更新人">
                        <el-input type="text" placeholder="系统自动生成" :value="nonFormInfo.updateBy" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="更新时间">
                        <el-input type="text" placeholder="系统自动生成" :value="nonFormInfo.updateTime" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                </el-form-item>
			</el-form>
            <div slot="footer">
                <el-button @click="visibleDialog = false">取消</el-button>
                <el-button type="primary" @click="submit">保存</el-button>
            </div>
		</el-dialog>
	</div>
</template>

<script>
import * as dictApi from '@/api/dict';
import ListArea from '@/components/ListArea';
import { isValidId } from '@/utils/validate';

export default {
    name: 'Dict',
	components: {
		ListArea
	},
	data() {
		return {
			inputObj: {
				input: ['字典名称','字典编码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				rowKey: 'lineKey',
				lazy: true,
				lazyFun: this.loadList,
				btn: ['添加','编辑','删除'],
				column: [
					{
						label: '字典名称',
						field: 'dictName',
						notSort: true,
					},
					{
						label: '字典编码',
						field: 'dictCode',
					},
					{
						label: '备注',
						field: 'note',
						notSort: true,
					},
					{
						label: '类型',
						field: 'dictType',
					},
					{
						label: '值',
						field: 'dictValue',
					},
					{
						label: '值类型',
						field: 'valueType',
					},
				],
			},
			sortData: [],
			currentPage: 1,
			title: '',
			visibleDialog: false,
			formInfo: {
				dictName: '',
				note: '',
				dictCode: '',
				dictValue: '',
                dictType: ''
			},
            nonFormInfo: {
				createTime: '', 
				createBy: '', 
				updateTime: '', 
				updateBy: '',
			},
			formRules: {
				dictName: [{ required: true, trigger: 'blur', message: '名称不能为空！' }],
				dictCode: [{ required: true, trigger: 'blur', message: '编码不能为空！' }],
				dictValue: [{ required: true, trigger: 'blur', message: '值不能为空！' }]
			},
			typeVal: 0,
			typeArr: [
				{
					value: 0,
					label: '类别节点'
				},
				{
					value: 1,
					label: '值节点'
				}
			],
			valueTypeVal: 0,
			valueTypeArr: [
				{
					value: 0,
					label: '字符串'
				},
				{
					value: 1,
					label: '整型'
				},
				{
					value: 2,
					label: '长整型'
				},
				{
					value: 3,
					label: '小数类型'
				},
				{
					value: 4,
					label: '布尔类型'
				}
			],
		};
	},
	filters: {
		valChange(val) {
			let txt = ''
			switch (val) {
				case 0:
					txt = '字符串';
					break;

				case 1:
					txt = '整型';
					break;

				case 2:
					txt = '长整型';
					break;

				case 3:
					txt = '小数类型';
					break;

				case 4:
					txt = '布尔类型';
					break;
			}
			return txt
		},
		typeChange(val) {
			let txt = ''
			switch (val) {
				case 0:
					txt = '类别节点';
					break;

				case 1:
					txt = '值节点';
					break;
			}
			return txt
		}
	},
	mounted() {
		this.getPage();
	},
	methods: {
		handleInput(data) {
			if (data === 'add') {
				this.openDialog(0);
			} else {
				this.dictName = data.input[0].value;
				this.dictCode = data.input[1].value;
				this.getPage(true);
			}
		},
		handleTable(obj) {
			const { type, data } = obj;
			switch (type) {
				case 'pagination':
					this.currentPage = data;
					this.getPage();
					break;
					
				case 'sort':
					this.sortData = [
					    {
					        property: data.prop,
					        asc: data.order == 'ascending'
					    }
					];
					this.getPage();
					break;
					
				case 'btn':
					this.openDialog(data);
					break;
			}
		},
		getPage(isSearch) {
            if (isSearch) this.currentPage = 1
			let obj = {
				dictCode: this.dictCode,
				dictName: this.dictName,
				pageNumber: this.currentPage,
				orderItems: this.sortData,
				parentId: '0'
			};
			if(obj.parentDictCode) delete obj.parentId;
			dictApi.page(obj).then(res => {
				for (let item of res.content) {
					item.lineKey = item.id;
					if (item.dictType === 0 || !isValidId(item.parentId)) item.hasChildren = true;
				}
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			});
		},
		closeDialog() {
			// 关闭弹框清空数据
			this.typeVal = '';
			this.valueTypeVal = '';
			for (let key in this.formInfo) {
				this.formInfo[key] = '';
			}
			this.$refs.form.clearValidate();
		},
		submit() {
			this.$refs.form.validate(async valid => {
				if (valid !== false) {
					this.formInfo.valueType = this.valueTypeVal;
					this.formInfo.dictType = this.typeVal;
					//TODO: 暂时写死“启用”，界面还没加
					this.formInfo.enabled = 1;
					let flag = null;
					switch (this.title) {
						case '新增数据字典信息':
							flag = await dictApi.add(this.formInfo);
							break;
			
						case '编辑数据字典信息':
							flag = await dictApi.edit(this.formInfo);
							break;
					}
					this.$message({
						type: 'success',
						message: '操作成功',
						duration: 1000,
						onClose: () => {
							this.visibleDialog = false;
							if (!isValidId(this.formInfo.parentId)) {
								this.getPage();
							} else {
								this.loadList({ id: this.formInfo.parentId }).then(result => {
									this.$refs.listTable.resetChild(this.formInfo.lineKey, result);
								})
							}
						}
					});
				};
			});
		},
		openDialog(obj) {
			const type = typeof obj === 'number' ? obj : obj.type
			switch (type) {
				case 0:
					this.title = '新增数据字典信息';
					this.visibleDialog = true;
					this.typeVal = 0;
					this.valueTypeVal = 0;
					if (typeof this.formInfo.id === 'number') delete this.formInfo.id;
					if (obj.data) {
						this.formInfo.lineKey = obj.data.lineKey;
						this.formInfo.parentId = obj.data.id;
					} 
					break;

				case 1:
					this.title = '编辑数据字典信息';
					this.visibleDialog = true;
					
					this.typeVal = obj.data.dictType;
					this.valueTypeVal = obj.data.valueType;
					this.formInfo.id = obj.data.id;
					this.formInfo.dictCode = obj.data.dictCode;
					this.formInfo.dictName = obj.data.dictName;
					this.formInfo.dictValue = obj.data.dictValue;
					this.formInfo.parentId = obj.data.parentId;
					this.formInfo.note = obj.data.note;
					this.formInfo.lineKey = obj.data.parentId;
					
                    this.nonFormInfo.createTime = obj.data.createTime;
                    this.nonFormInfo.createBy = obj.data.createBy;
                    this.nonFormInfo.updateTime = obj.data.updateTime;
                    this.nonFormInfo.updateBy = obj.data.updateBy;
					break;
					
				case 2:
					this.$confirm('此操作将删除该记录, 是否继续？', '提示', {
						showClose: false,
						type: 'warning'
					}).then(() => {
						dictApi.remove({ids: [obj.data.id]}).then(() => {
							this.$message({
								type: 'success',
								message: '删除成功',
								duration: 1000,
								onClose: () => {
									if (!isValidId(obj.data.parentId)) {
										this.getPage();
									} else {
										this.loadList({ id: obj.data.parentId }).then(res => {
											this.$refs.listTable.resetChild(obj.data.parentId, res);
										})
									}
								}
							})
						})
					}).catch(() => {});
					break;
			}
		},
		loadList(tree) {
			return new Promise((resolve, reject) => {
				dictApi.list({ parentId: tree.id, pageSize: 200 }).then(res => {
					for (let item of res) {
						item.lineKey = item.id;
						item.hasChildren = true;
					}
					resolve(res)
				})
			})
		},
	}
};
</script>
