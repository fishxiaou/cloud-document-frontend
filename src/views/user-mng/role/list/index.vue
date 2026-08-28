<template>
	<list-area :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
		<template #enabled="enabledSlotProps">
			<span :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">
				{{ enabledSlotProps.row.enabled ? '启用' : '停用' }}
			</span>
		</template>
	</list-area>
</template>

<script>
import ListArea from '@/components/ListArea';
import {page as rolePage} from "@/api/role";
export default {
	name: 'RoleList',
	components: {
		ListArea
	},
	data() {
		return {
			inputObj: {
				input: ['角色名称','角色编码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				btn: ['编辑'],
				column: [
					{
						label: '角色名称',
						field: 'roleName',
						notSort: true,
					},
					{
						label: '角色编码',
						field: 'roleCode',
						notSort: true,
					},
					{
						label: '描述',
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
			currentPage: 1,
			title: '',
			roleName: '',
			roleCode: '',
		}
	},
	mounted() {
		this.page();
	},
	activated() {
		if (this.$route.query.refresh) this.page(true);
	},
	methods: {
		handleInput(data) {
			if (data === 'add') {
				this.openDialog('add');
			} else {
				this.roleName = data.input[0].value;
				this.roleCode = data.input[1].value;
				this.page('search');
			}
		},
		handleTable(obj) {
			const { type, data } = obj;
			switch (type) {
				case 'pagination':
					this.currentPage = data;
					this.page();
					break;
					
				case 'btn':
					this.openDialog('edit', data);
					break;
			}
		},
		page(isSearch){
			if (isSearch) this.currentPage = 1;
			rolePage({
				roleName: this.roleName,
				roleCode: this.roleCode,
				pageNumber: this.currentPage
			}).then(res => {
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			})
		},
		openDialog(type, object) {
			switch (type) {
				case 'add':
					this.$bus.emit('roleReset');
					this.$router.push({
						path: '/user-mng/role/edit'
					});
					break;

				case 'edit':
					this.$bus.emit('roleReset', object.data.id);
					this.$router.push({
						path: '/user-mng/role/edit',
						query: {
							id: object.data.id
						}
					});
					break;
			}
		},
	}
}
</script>

