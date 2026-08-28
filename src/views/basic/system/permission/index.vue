<template>
	<div>
		<list-area ref="listTable" :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #permissionType="permissionTypeSlotProps">
				<div>{{ permissionTypeSlotProps.row.permissionType | permissionTypeConvert }}</div>
			</template>
			<template #componentType="componentTypeSlotProps">
				<div>{{ componentTypeSlotProps.row.componentType | componentTypeConvert }}</div>
			</template>
			<template #enabled="enabledSlotProps">
				<div :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">{{ enabledSlotProps.row.enabled ? '启用' : '停用' }}</div>
			</template>
		</list-area>

		<el-dialog width="640px" :visible.sync="visibleDialog" @closed="closeDialog">
            <title-area slot="title" :title="title"></title-area>
			<el-form ref="form" class="inline-form" label-position="top" :model="formInfo" :rules="formRules">
                <el-form-item>
                    <el-form-item label="名称" prop="permissionName">
                        <el-input type="text" placeholder="请输入名称" v-model="formInfo.permissionName" />
                    </el-form-item>
                    <el-form-item label="编码" prop="permissionCode">
                        <el-input type="text" placeholder="请输入编码" v-model="formInfo.permissionCode"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item>
					<el-form-item label="序号" prop="orders">
					    <el-input type="number" placeholder="请输入序号" v-model="formInfo.orders"></el-input>
					</el-form-item>
                    <!-- <el-form-item label="资源URI" prop="uri">
                        <el-input type="text" placeholder="请输入资源URI" v-model="formInfo.uri"></el-input>
                    </el-form-item> -->
					<el-form-item label="图标" prop="icon">
						<el-input type="text" placeholder="图标" v-model="formInfo.icon"></el-input>
					</el-form-item>
                </el-form-item>
                <el-form-item>
                    <el-form-item label="类型" prop="permissionType">
                        <el-select v-model="formInfo.permissionType" style="width: 100%;">
                            <el-option v-for="item in permissionTypes" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                    </el-form-item>
					<el-form-item label="是否启用" prop="enabled">
						<el-switch v-model="formInfo.enabled"></el-switch>
					</el-form-item>
                </el-form-item>
				<el-form-item>
                    <el-form-item label="组件类型" prop="componentType">
                        <el-select v-model="formInfo.componentType" style="width: 100%;">
							<el-option v-for="item in componentTypes" :key="item.value" :label="item.label" :value="item.value"></el-option>
						</el-select>
                    </el-form-item>
                    <el-form-item label="路由地址" prop="path">
                        <el-input type="text" placeholder="请输入路由地址" v-model="formInfo.path"></el-input>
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
			</el-form>
            <div slot="footer">
                <el-button @click="visibleDialog = false">取消</el-button>
                <el-button type="primary" @click="submit">保存</el-button>
            </div>
		</el-dialog>
	</div>
</template>

<script>
import * as permissionApi from '@/api/permission';
import ListArea from '@/components/ListArea';
import { isValidId } from '@/utils/validate';

export default {
    name: 'Authority',
	components: {
		ListArea
	},
	data() {
		return {
			inputObj: {
				input: ['权限名称','权限编码'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				rowKey: 'lineKey',
				lazy: true,
				lazyFun: this.loadList,
				btn: ['添加','编辑'],
				column: [
					{
						label: '名称',
						field: 'permissionName',
						notSort: true,
					},
					{
						label: '编码',
						field: 'permissionCode',
					},
					{
						label: '类型',
						field: 'permissionType',
						notSort: true,
					},
					{
						label: '是否启用',
						field: 'enabled',
						notSort: true,
					},
					{
						label: '资源URI',
						field: 'uri',
						notSort: true,
					},
					{
						label: '组件类型',
						field: 'componentType',
						notSort: true,
					},
					{
						label: '路由地址',
						field: 'path',
						notSort: true,
					},
				],
			},
			formInfo: {
				permissionName: '',
				permissionCode: '',
				enabled: true,
                permissionType: 1,
                icon: '',
                orders: '',
                uri: '',
				component: '',
				path: '',
				componentType: '',
			},
			formRules: {
				permissionName: [{ required: true, trigger: 'blur', message: '名称不能为空！' }],
				orders: [{ required: true, trigger: 'blur', message: '序号不能为空！' }],
				permissionType: [{ required: true, trigger: 'change', message: '权限类型不能为空！' }],
				permissionCode: [{ required: true, trigger: 'blur', message: '编码不能为空！' }],
				enabled: [{ required: true, trigger: 'blur', message: '是否启用标识不能为空！' }],
			},
            nonFormInfo: {
				createTime: '', 
				createBy: '', 
				updateTime: '', 
				updateBy: '',
			},
			// 权限类型(0:根目录,1:目录,2:菜单,3:按钮,4:操作,5:菜单组)
			permissionTypes: [
				{
					label: '根目录',
					value: 0
				},
				{
					label: '目录',
					value: 1
				},
				{
					label: '菜单',
					value: 2
				},
				{
					label: '按钮',
					value: 3
				},
				{
					label: '操作',
					value: 4
				},
                {
                	label: '菜单组',
                	value: 5
                }
			],
			title: '',
			visibleDialog: false,
			currentPage: 1,
			permissionCode: '',
			permissionName: '',
            orderItems: [],
            isShow: false,
			permissionType: null,
			componentTypes: [
				{
					label: '组件',
					value: 0,
				},
				{
					label: '内链接',
					value: 1,
				},
			]
		}
	},
	filters: {
		permissionTypeConvert(val) {
			let txt = ''
			// 权限类型(0:根目录,1:目录,2:菜单,3:按钮,4:操作,5:菜单组)
			switch (val) {
				case 0:
					txt = '根目录';
					break;
				case 1:
					txt = '目录';
					break;
				case 2:
					txt = '菜单';
					break;
				case 3:
					txt = '按钮';
					break;
				case 4:
					txt = '操作';
					break;
                case 5:
                	txt = '菜单组';
                	break;
			}
			return txt;
		},
		componentTypeConvert(val) {
			let txt = ''
			// 组件类型(0:组件,1:内链接,2:外链接)
			switch (val) {
				case 1:
					txt = '内链接';
					break;
				case 2:
					txt = '外链接';
					break;
				default:
					txt = '组件'
			}
			return txt;
		}
	},
	created() {
		this.tableObj.column[2].filters = this.permissionTypes.map(item => {
			return {
				text: item.label,
				value: item.value
			}
		})
	},
	mounted() {
		this.getPage()
	},
	methods: {
		handleInput(data) {
			if (data === 'add') {
				this.openDialog(0);
			} else {
				this.permissionName = data.input[0].value;
				this.permissionCode = data.input[1].value;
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
					
				case 'filter':
					this.permissionType = data.type[0]
					this.getPage(true)
					break;
					
				case 'sort':
					this.orderItems = [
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
			const obj = {
				permissionCode: this.permissionCode,
				permissionName: this.permissionName,
				pageNumber: this.currentPage,
				permissionType: this.permissionType,
				orderItems: this.orderItems,
				parentId: 0,
			}
			permissionApi.page(obj).then((res) => {
				for (let item of res.content) {
					item.lineKey = item.id;
					item.hasChildren = true;
				}
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			})
		},
		loadList(tree) {
			return new Promise((resolve, reject) => {
				permissionApi.list({parentId: tree.id, pageSize: 200}).then(res => {
					for (let item of res) {
						item.lineKey = item.id;
						item.hasChildren = true
					}
					resolve(res)
				})
			})
		},
		openDialog(obj) {
			const type = typeof obj === 'number' ? obj : obj.type
			switch (type) {
				case 0:
					this.visibleDialog = true;
					this.title = '新增权限信息';
                    this.formInfo.type = 1;
					if (typeof this.formInfo.id === 'number') delete this.formInfo.id;
					if (obj && obj.data.id) this.formInfo.parentId = obj.data.id;
                    this.formInfo.enabled = true;
					if (obj.data) this.formInfo.lineKey = obj.data.lineKey;
					break;
					
				case 1:
					this.visibleDialog = true;
					this.title = '编辑权限信息';
					
					this.formInfo.id = obj.data.id;
					this.formInfo.permissionName = obj.data.permissionName;
					this.formInfo.permissionCode = obj.data.permissionCode;
					this.formInfo.uri = obj.data.uri;
					this.formInfo.enabled = !!obj.data.enabled;
                    this.formInfo.permissionType = obj.data.permissionType;
                    this.formInfo.icon = obj.data.icon;
                    this.formInfo.orders = obj.data.orders;
                    this.formInfo.parentId = obj.data.parentId;
					this.formInfo.lineKey = obj.data.parentId;
					this.formInfo.componentType = obj.data.componentType;
					this.formInfo.component = obj.data.component;
					this.formInfo.path = obj.data.path;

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
						permissionApi.remove({ids: [obj.data.id]}).then(() => {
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
		closeDialog() {
			this.formInfo.type = 1;
			this.$refs.form.clearValidate();
			for (let i in this.formInfo) {
				this.formInfo[i] = '';
			}
		},
		submit() {
			this.$refs.form.validate(async valid => {
				if (valid !== false) {
					let getRes = null;
					// api中enabled是数字0/1，这里需要转换
					this.formInfo.enabled = !!this.formInfo.enabled ? 1 : 0;
					switch (this.title) {
						case '新增权限信息':
							getRes = await permissionApi.add(this.formInfo);
							break;

						case '编辑权限信息':
							getRes = await permissionApi.edit(this.formInfo);
							break;
					}
					// 还原页面值为true/false
					this.formInfo.enabled = !!this.formInfo.enabled;
					this.$message({
						type: 'success',
						message: '操作成功',
						duration: 1000,
						onClose: () => {
							this.visibleDialog = false;
							if (!isValidId(this.formInfo.parentId)) {
								this.getPage();
							} else {
								this.loadList({ id: this.formInfo.parentId, pageSize: 200 }).then(result => {
									this.$refs.listTable.resetChild(this.formInfo.lineKey, result);
								})
							}
						}
					});
				};
			});
		},
	}
}
</script>
