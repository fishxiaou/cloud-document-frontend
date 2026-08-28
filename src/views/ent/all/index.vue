<template>
	<div>
		<list-area :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #enabled="enabledSlotProps">
				<span :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">
					{{ enabledSlotProps.row.enabled ? '启用' : '停用' }}
				</span>
			</template>
		</list-area>

		<el-dialog width="640px" :visible.sync="visibleDialog" @closed="closeDialog">
            <title-area slot="title" :title="title"></title-area>
			<el-form ref="form" class="inline-form" label-position="top" :model="formInfo" :rules="formRules">
                <el-form-item>
                    <el-form-item label="组织编码" prop="entCode">
                        <el-input type="text" placeholder="请输入组织编码" v-model="formInfo.entCode" :disabled="formInfo.id"></el-input>
                    </el-form-item>
                    <el-form-item label="组织名称" prop="entName">
                        <el-input type="text" placeholder="请输入组织名称" v-model="formInfo.entName"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item>
                    <el-form-item label="备注" prop="note">
                        <el-input type="text" placeholder="请输入备注" v-model="formInfo.note" />
                    </el-form-item>
                    <el-form-item label="是否启用" prop="enabled">
                        <el-switch v-model="formInfo.enabled"></el-switch>
                    </el-form-item>
                </el-form-item>
                <el-form-item v-show="formInfo.id">
                    <el-form-item label="创建人">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.createBy" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="创建时间">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.createTime" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item v-show="formInfo.id">
                    <el-form-item label="更新人">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.updateBy" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="更新时间">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.updateTime" :readonly="true" class="input_not-modify"></el-input>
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
import * as entApi from '@/api/ent';
import ListArea from '@/components/ListArea';
export default {
    name: 'EntAll',
	components: {
	    ListArea
	},
	data() {
		return {
			inputObj: {
				input: ['组织名称','组织编码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				btn: ['编辑'],
				column: [
					{
						label: '组织名称',
						field: 'entName',
					},
					{
						label: '组织编码',
						field: 'entCode',
					},
					{
						label: '备注',
						field: 'note',
						notSort: true,
					},
					{
						label: '是否启用',
						field: 'enabled',
						notSort: true,
					},
				],
			},
			codeVal: '',
			nameVal: '',
			currentPage: 1,
			title: '',
			visibleDialog: false,
			formInfo: {
				entName: '',
				note: '',
				enabled: true,
				entCode: '',
				createTime: '',
				createBy: '',
				updateTime: '',
				updateBy: '',
			},
			formRules: {
				entName: [{ required: true, trigger: 'blur', message: '组织名称不能为空！' }],
				entCode: [{ required: true, trigger: 'blur', message: '组织编码不能为空！' }]
			},
            sortData: [],
		};
	},
	mounted() {
		this.getPage();
	},
	methods: {
		handleInput(data) {
			if (data === 'add') {
				this.openDialog('add');
			} else {
				this.nameVal = data.input[0].value;
				this.codeVal = data.input[1].value;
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
					]
					this.getPage()
					break;
					
				case 'btn':
					this.openDialog('edit', data);
					break;
			}
		},
		getPage(isSearch) {
            if (isSearch) this.currentPage = 1;
			
			const obj = {
				entCode: this.codeVal,
				entName: this.nameVal,
				pageNumber: this.currentPage,
				orderItems: this.sortData
			};
			
			entApi.pageAll(obj).then(res => {
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			});
		},
		closeDialog() {
			// 关闭弹框清空数据
            this.$refs.form.clearValidate();
			for (let key in this.formInfo) {
				this.formInfo[key] = '';
			}
		},
		submit() {
			this.$refs.form.validate(valid => {
				if (valid === false) return;
				this.formInfo.enabled = !!this.formInfo.enabled ? 1 : 0;
				switch (this.title) {
					case '新增组织信息':
						entApi.add(this.formInfo).then(() => {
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

					case '编辑组织信息':
						entApi.edit(this.formInfo).then(() => {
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
				this.formInfo.enabled = !!this.formInfo.enabled;
			});
		},
		openDialog(type, obj) {
			this.visibleDialog = true;
			switch (type) {
				case 'add':
					if (typeof this.formInfo.id === 'number') delete this.formInfo.id;
					this.title = '新增组织信息';
					this.formInfo.enabled = true;
					break;

				case 'edit':
					this.title = '编辑组织信息';
					this.formInfo.id = obj.data.id;
					for (let key in this.formInfo) {
						this.formInfo[key] = obj.data[key]
					}
					this.formInfo.enabled = !!obj.data.enabled;
					break;
			}
		},
	}
};
</script>