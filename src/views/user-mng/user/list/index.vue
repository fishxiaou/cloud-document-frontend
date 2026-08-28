<template>
	<div class="tree-page app-content">
		<el-tree ref="tree" class="nav" lazy highlight-current :indent="8" :props="{ label: 'name', isLeaf: 'leaf' }"
			:load="loadNode" @node-click="nodeClick">
			<span class="ellipsis" slot-scope="{node}">
				<span :title="node.label">{{node.label}}</span>
			</span>
		</el-tree>
		<list-area class="table" :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #enabled="enabledSlotProps">
				<span :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">
					{{ enabledSlotProps.row.enabled ? '启用' : '停用' }}
				</span>
			</template>
			<template #gender="genderSlotProps">
				<span>{{ genderSlotProps.row.gender | sexVal }}</span>
			</template>
			<template #bizType="bizTypeSlotProps">
				<span>{{ computedtype(bizTypeSlotProps.row.bizType) }}</span>
			</template>
			<template #inputArea="inputArea">
				<upload-excel url="/api/sys/user/excel-import" :type="'excel:template:userImport'"
					@success="() => { page() }" />
			</template>
			<template #btnArea="btnAreaSlot">
				<btn-area :btn="['编辑', (btnAreaSlot.row.enabled ? '禁用' : '启用')]"
					@clickBtn="openDialog($event, btnAreaSlot.row)"></btn-area>
			</template>
		</list-area>
	</div>
</template>

<script>
import ListArea from '@/components/ListArea';
import UploadExcel from '@/components/UploadExcel'
import * as userApi from '@/api/user';
import { list as orgList } from '@/api/org';
import * as dictApi from "@/api/dict";

export default {
	name: 'UserList',
	components: {
		UploadExcel,
		ListArea
	},
	data() {
		return {
			inputObj: {
				input: ['用户名称', '用户昵称', '手机号码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				opWidth: 100,
				column: [
					{
						label: '用户名称',
						field: 'username',
					},
					{
						label: '用户昵称',
						field: 'nickname',
						notSort: true,
					},
					{
						label: '性别',
						field: 'gender',
						notSort: true,
					},
					{
						label: '手机号',
						field: 'mobile',
						notSort: true,
					},
					{
						label: '类型',
						field: 'bizType',
						notSort: true,
					},
					{
						label: '是否启用',
						field: 'enabled',
						notSort: true,
					},
				],
			},
			username: '',
			nickname: '',
			mobile: '',
			orgId: 0,
			currentPage: 1,
			title: '',
			userBizTypeDictList: [],
		};
	},
	filters: {
		sexVal(val) {
			let txt = '';
			switch (val) {
				case 0:
					txt = '未知';
					break;

				case 1:
					txt = '男';
					break;

				case 2:
					txt = '女';
					break;
			}
			return txt;
		}
	},
	async mounted() {
		this.page();
		this.userBizTypeDictList = await dictApi.list({
			parentDictCode: "user:bizType",
		});
	},
	activated() {
		if (this.$route.query.refresh) this.page(true);
	},
	methods: {
		computedtype(val){
			let target = this.userBizTypeDictList.find(v => v.dictCode == val);
			return target ? target.dictName : '';
		},
		handleInput(data) {
			if (data === 'add') {
				this.openDialog(0);
			} else {
				this.username = data.input[0].value;
				this.nickname = data.input[1].value;
				this.mobile = data.input[2].value;
				this.page(true);
			}
		},
		handleTable(obj) {
			if (obj.type === 'pagination') {
				this.currentPage = obj.data;
				this.page();
			}
		},
		page(type) {
			if (type) {
				this.currentPage = 1;
			}
			userApi.page({
				username: this.username,
				nickname: this.nickname,
				mobile: this.mobile,
				orgId: this.orgId,
				pageNumber: this.currentPage,
				pageSize: 20,
			}).then(res => {
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			});
		},
		openDialog(type, data) {
			switch (type) {
				case 0:
					this.$bus.emit('userReset', data && data.id ? data.id : null);
					this.$router.push({
						path: '/user-mng/user/edit',
						query: {
							id: data && data.id ? data.id : null
						}
					});
					break;

				case 1:
					this.disableOrUse(data);
					break;
			}
		},
		disableOrUse(object) {
			this.$confirm(`此操作将${object.enabled ? '禁用' : '启用'}该记录, 是否继续？`, '提示', {
				showClose: false,
				type: 'warning'
			})
				.then(() => {
					userApi.updateEnableStatus(object.id, !!object.enabled ? 0 : 1).then(res => {
						this.$message({
							type: 'success',
							message: `已${object.enabled ? '禁用' : '启用'}`,
							duration: 1200,
							onClose: () => {
								this.page();
							}
						});
					});
				})
				.catch(() => { });
		},
		loadNode(node, resolve) {
			if (node.level === 0) {
				resolve([{
					id: 0,
					name: '全部'
				}]);
			} else if (node.level >= 1) {
				orgList({ parentId: node.data.id, pageSize: 200 }).then(res => {
					let data = res.content.map(org => {
						return {
							id: org.id,
							name: org.orgName
						};
					});
					resolve(data);
				});
			}
		},
		nodeClick(data) {
			this.orgId = data.id;
			this.page(true);
		},
	}
};
</script>

<style lang="scss" scoped>
@import '@/styles/tree.scss';

.ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
</style>
