<template>
	<div>
		<!-- <div class="display-align-center">
			<el-input type="text" placeholder="请输入编码" class="search-input" v-model="codeVal" @change="getPage(true)" />
			<el-input type="text" placeholder="请输入名称" class="search-input" v-model="nameVal" @change="getPage(true)" />
			<el-button type="primary" icon="el-icon-search">搜索</el-button>
			<el-button type="primary" icon="el-icon-plus" @click="openDialog(2)">添加</el-button>
		</div>

		<popover-table
			style="margin: 10px 0;"
			:tableData="tableData" 
			:tableColumn="bindTableColumn" 
			@clickBtn="openDialog" 
			@sortChange="sortChange"
		>
			<template #valueType="valueTypeSlotProps">
				<div>{{ valueTypeSlotProps.row.valueType | valChange}}</div>
			</template>
		</popover-table>

		<el-pagination
			background
			@current-change="handleCurrentChange"
			:current-page="currentPage"
			:page-size="20"
			layout="total, prev, pager, next, jumper"
			:total="total"
		></el-pagination> -->
		<list-area :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #valueType="valueTypeSlotProps">
				<div>{{ valueTypeSlotProps.row.valueType | valChange}}</div>
			</template>
		</list-area>

		<el-dialog width="640px" :visible.sync="visibleDialog" @closed="closeDialog">
            <title-area slot="title" :title="title"></title-area>
			<el-form ref="form" class="inline-form"  label-position="top" :model="formInfo" :rules="formRules">
				<el-form-item>
                    <el-form-item label="编码" prop="configCode">
                        <el-input type="text" placeholder="请输入编码" v-model="formInfo.configCode"></el-input>
                    </el-form-item>
                    <el-form-item label="名称" prop="configName">
                        <el-input type="text" placeholder="请输入名称" v-model="formInfo.configName"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item>
					<el-form-item label="值" prop="configValue">
						<el-input type="text" placeholder="请输入值" v-model="formInfo.configValue"></el-input>
					</el-form-item>
                    <el-form-item label="值类型">
                        <el-select style="width: 100%;" v-model="selectValue">
                            <el-option v-for="item in options" :key="item.value" :label="item.text" :value="item.value"></el-option>
                        </el-select>
                    </el-form-item>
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
                <el-form-item label="备注" prop="note">
                    <el-input type="textarea" placeholder="请输入备注" v-model="formInfo.note" />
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
import ListArea from '@/components/ListArea';
import { page as configPage, add as configAdd, edit as configEdit, remove as configRemove } from '@/api/config';

export default {
    name: 'Config',
	components: {
		ListArea
	},
	data() {
		return {
			inputObj: {
				input: ['参数名称', '参数编码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				column: [
					{
						label: '参数名称',
						field: 'configName',
						notSort: true,
					},
					{
						label: '参数编码',
						field: 'configCode',
					},
					{
						label: '参数值',
						field: 'configValue',
						notSort: true,
					},
					{
						label: '值类型',
						field: 'valueType',
						notSort: true,
					},
					{
						label: '备注',
						field: 'note',
						notSort: true,
					},
				],
			},
			sortData: [],
			currentPage: 1,
			title: '',
			visibleDialog: false,
			formInfo: {
				configName: '',
				note: '',
				configCode: '',
				configValue: ''
			},
            nonFormInfo: {
				createTime: '', 
				createBy: '', 
				updateTime: '', 
				updateBy: '',
			},
			formRules: {
				configName: [{ required: true, trigger: 'blur', message: '参数名称不能为空！' }],
				configCode: [{ required: true, trigger: 'blur', message: '参数编码不能为空！' }],
				configValue: [{ required: true, trigger: 'blur', message: '参数值不能为空！' }]
			},
			selectValue: 0,
			options: [
				{
					value: 0,
					text: '字符串'
				},
				{
					value: 1,
					text: '整型'
				},
				{
					value: 2,
					text: '长整型'
				},
				{
					value: 3,
					text: '小数类型'
				},
				{
					value: 4,
					text: '布尔类型'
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
		}
	},
	mounted() {
		this.getPage();
	},
	methods: {
		handleInput(data) {
			if (data === 'add') {
				this.openDialog(2);
			} else {
				this.configName = data.input[0].value;
				this.configCode = data.input[1].value;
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
							asc: data.order === 'ascending'
						}
					]
					this.getPage()
					break;
					
				case 'btn':
					this.openDialog(data);
					break;
			}
		},
		getPage(isSearch) {
            if (isSearch) this.currentPage = 1
			const obj = {
				configCode: this.configCode,
				configName: this.configName,
				pageNumber: this.currentPage,
				orderItems: this.sortData,
			};
			configPage(obj).then(res => {
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			});
		},
		closeDialog() {
			// 关闭弹框清空数据
			this.selectValue = 0
			this.$refs.form.clearValidate();
			for (let key in this.formInfo) {
				this.formInfo[key] = '';
			}
		},
		submit() {
			this.$refs.form.validate(valid => {
				if (valid === false) return;
				this.formInfo.valueType = this.selectValue;
				//TODO: 暂时写死“启用”，界面还没加
				this.formInfo.enabled = 1;
				switch (this.title) {
					case '新增系统参数信息':
						configAdd(this.formInfo).then(() => {
							this.$message({
								type: 'success',
								message: '操作成功',
								duration: 1000,
								onClose: () => {
							        this.getPage();
							        this.visibleDialog = false;
							    }
							});
						});
						break;

					case '编辑系统参数信息':
						configEdit(this.formInfo).then(() => {
							this.$message({
								type: 'success',
								message: '操作成功',
								duration: 1000,
								onClose: () => {
							        this.getPage();
							        this.visibleDialog = false;
							    }
							});
						});
						break;
				}
			});
		},
		openDialog(obj) {
			const type = typeof obj === 'number' ? obj : obj.type 
			switch (type) {
				case 0:
					this.title = '编辑系统参数信息';
					this.visibleDialog = true;
					this.formInfo.id = obj.data.id;
					this.selectValue = obj.data.valueType;
					for (let key in this.formInfo) {
						this.formInfo[key] = obj.data[key];
					}
                    this.nonFormInfo.createTime = obj.data.createTime;
                    this.nonFormInfo.createBy = obj.data.createBy;
                    this.nonFormInfo.updateTime = obj.data.updateTime;
                    this.nonFormInfo.updateBy = obj.data.updateBy;
					break;
					
				case 1:
					this.$confirm('此操作将删除该记录, 是否继续？', '提示', {
						showClose: false,
						type: 'warning'
					}).then(() => {
						configRemove({ids: [obj.data.id]}).then(() => {
							this.$message({
								type: 'success',
								message: '删除成功',
								duration: 1000,
								onClose: () => {
									if (this.tableObj.tableData.length === 1) this.currentPage = 1;
									this.getPage();
								}
							})
						})
					}).catch(() => {});
					break;
					
				case 2:
					this.title = '新增系统参数信息';
					this.visibleDialog = true;
					if (typeof this.formInfo.id === 'number') delete this.formInfo.id;
					break;
			}
		},
	}
};
</script>
