<template>
	<div>
		<list-area :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #enabled="enabledSlotProps">
				<span :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">
					{{ enabledSlotProps.row.enabled ? '启用' : '停用' }}
				</span>
			</template>
		</list-area>

		<el-dialog width="640px" :visible.sync="visibleDialog">
            <title-area slot="title" title="组织信息"></title-area>
			<el-form ref="form" class="inline-form" label-position="top" :model="formInfo" :disabled="true">
				<el-form-item>
					<el-form-item label="组织编码">
						<el-input type="text" v-model="formInfo.entCode"></el-input>
					</el-form-item>
					<el-form-item label="组织名称">
						<el-input type="text" v-model="formInfo.entName"></el-input>
					</el-form-item>
				</el-form-item>
				<el-form-item>
                    <el-form-item label="备注">
                    	<el-input type="text" v-model="formInfo.note" />
                    </el-form-item>
					<el-form-item label="是否启用">
						<el-switch v-model="formInfo.enabled"></el-switch>
					</el-form-item>
				</el-form-item>
				<el-form-item>
					<el-form-item label="创建人">
						<el-input type="text" :value="formInfo.createBy"></el-input>
					</el-form-item>
					<el-form-item label="创建时间">
						<el-input type="text" :value="formInfo.createTime"></el-input>
					</el-form-item>
				</el-form-item>
				<el-form-item>
					<el-form-item label="更新人">
						<el-input type="text" :value="formInfo.updateBy"></el-input>
					</el-form-item>
					<el-form-item label="更新时间">
						<el-input type="text" :value="formInfo.updateTime"></el-input>
					</el-form-item>
				</el-form-item>
			</el-form>
		</el-dialog>
	</div>
</template>

<script>
import * as entApi from '@/api/ent';
import ListArea from '@/components/ListArea';
export default {
    name: 'EntSelf',
	components: {
	    ListArea
	},
	data() {
		return {
			inputObj: {
				isAdd: false,
				input: ['组织名称','组织编码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				btn: ['详情'],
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
			visibleDialog: false,
			formInfo: {
				entName: '',
				note: '',
				enabled: true,
				entCode: '',
				createTime: '', 
				createBy: '', 
				updateTime: '', 
				updateBy: ''
			},
            sortData: [],
		};
	},
	mounted() {
		this.getPage();
	},
	methods: {
		handleInput(data) {
			this.nameVal = data.input[0].value;
			this.codeVal = data.input[1].value;
			this.getPage(true);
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
					this.visibleDialog = true;
					this.formInfo = data.data;
					this.formInfo.enabled = !!this.formInfo.enabled;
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
			entApi.page(obj).then(res => {
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			});
		},
	}
};
</script>

<style scoped>
::v-deep .el-dialog__body {
	padding: 20px 38px;
}
</style>