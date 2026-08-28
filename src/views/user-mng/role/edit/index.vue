<template>
	<div class="form-layout app-content">
	    <div class="form-top">
            <title-area style="margin-bottom: 10px;" title="角色信息" :btn="[{icon: 'ico_back',  bg: '#304156', title: '返回'},{icon: 'ico_save',bg: '#304156',title: '保存'}]" @clickBtn="submit"></title-area>

            <el-form ref="form" label-position="top" :model="formInfo" :rules="formRules" class="line-form margin-line">
                <el-form-item>
                    <el-form-item label="角色编码" prop="roleCode">
                        <el-input type="text" placeholder="请输入角色编码" v-model="formInfo.roleCode"></el-input>
                    </el-form-item>
                    <el-form-item label="角色名称" prop="roleName">
                        <el-input type="text" placeholder="请输入角色名称" v-model="formInfo.roleName"></el-input>
                    </el-form-item>
                    <el-form-item label="是否启用">
                        <el-switch v-model="formInfo.enabled"></el-switch>
                    </el-form-item>
                    <el-form-item label="角色描述">
                        <el-input type="text" placeholder="请输入内容" v-model="formInfo.note"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item>
					<el-form-item label="创建人" v-show="formInfo.id">
					    <el-input type="text" placeholder="系统自动生成" :value="formInfo.createBy" :readonly="true" class="input_not-modify"></el-input>
					</el-form-item>
                    <el-form-item label="创建时间" v-show="formInfo.id">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.createTime" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="更新人" v-show="formInfo.id">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.updateBy" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="更新时间" v-show="formInfo.id">
                        <el-input type="text" placeholder="系统自动生成" :value="formInfo.updateTime" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                </el-form-item>
            </el-form>
        </div>

        <div class="form-top" style="margin-top: 15px;">
            <title-area title="权限"></title-area>

            <div class="margin-line">
                <el-button style="margin: 10px 0;" type="primary" size="mini" icon="el-icon-plus" @click="openDialog">新增</el-button>

                <el-table border :data="tableDataPermissions">
                    <el-table-column type="index" width="50" label="序号"></el-table-column>
                    <el-table-column prop="permissionName" label="权限名称"></el-table-column>
                    <el-table-column prop="permissionCode" label="权限编码"></el-table-column>
                    <el-table-column label="操作" width="50">
                        <template slot-scope="scope">
                            <btn-area :btn="['删除']" @clickBtn="delInfo(scope.$index)"></btn-area>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </div>

        <popup-table
            ref="popupTable"
            title="添加权限"
            placeholder="请输入权限名称"
            :tableData="tableData"
            :labelData="{permissionName: '权限名称', permissionCode: '权限编码', type: '类型', enabled: '启用状态'}"
            :total="total"
			:lazy="false"
			:isSelect="true"
            @currentChange="handleCurrentChange"
            @searchConfirm="handleConfirm"
			@selectConfirm="selectConfirm"
        >
			<template #enabled="enabledSlotProps">
				<div :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">{{ enabledSlotProps.row.enabled ? '启用' : '禁用' }}</div>
			</template>
			<template #type="typeSlotProps">
				<div>{{ typeSlotProps.row.type | typeFilters }}</div>
			</template>
		</popup-table>
	</div>
</template>

<script>
	import * as roleApi from "@/api/role"
	import { page as permissionPage } from "@/api/permission";
    import PopupTable from '@/components/PopupTable';
    import comeBack from '@/mixins/come-back';
    import { deepClone } from '@/utils/common-utils';
    import { isValidId } from '@/utils/validate';
    export default {
        name: 'RoleEdit',
        mixins: [comeBack],
        components: {
            PopupTable
        },
        data() {
            return {
				total: 0,
                tableData: [],
                tableDataPermissions: [],
                formInfo: {},
                formRules: {
                    roleName: [{ required: true, trigger: 'blur', message: '角色名称不能为空！' }],
                    roleCode: [{ required: true, trigger: 'blur', message: '角色编码不能为空！' }]
                },
            };
        },
		filters: {
			typeFilters(val) {
				let txt = ''
				switch (val) {
					case 1:
						txt = '菜单';
						break;

					case 2:
						txt = '按钮';
						break;

					case 3:
						txt = '操作';
						break;

				    case 4:
				    	txt = 'APP端菜单';
				    	break;
				}
				return txt
			}
		},
        mounted(){
            this.info(this.$route.query.id);
        },
		activated() {
			this.$bus.once('roleReset', data => {
			    this.info(data);
			})
		},
        methods: {
            info(id) {
                this.tableDataPermissions = [];
                if (id) {
                    roleApi.detail(id).then(res => {
                        this.formInfo = Object.assign({}, this.formInfo, res);
                        this.formInfo.enabled = !!res.enabled;
                        if (res.permissions && res.permissions.length > 0) {
                            for (let idx in res.permissions) {
                                res.permissions[idx].id = res.permissions[idx].permissionId;
                            } 
                            this.tableDataPermissions = res.permissions;
                        }
                    });
                } else {
                    for (let i in this.formInfo) {
                        this.formInfo[i] = '';
                    }
                }
            },
            submit(type) {
				switch (type) {
				    case '保存':
						this.$refs.form.validate(valid => {
							if (valid === false) {
                                return;
                            }
                            let param = deepClone(this.formInfo);
                            param.permissionIds = [];
                            param.permissions = null;
                            param.enabled = !!param.enabled ? 1 : 0;
                            if (this.tableDataPermissions.length > 0) {
                                param.permissionIds = this.tableDataPermissions.map(item => {
                                    return item.id;
                                });
                            }

						    if (!isValidId(param.id)) {
						        roleApi.add(param).then(res => {
									this.$message({
										type: 'success',
										message: '添加成功',
										duration: 1000,
						                onClose: () => {
						                    this.backToPage('/user-mng/role/list', { refresh: true });
						                }
									})
						        });
						    } else {
						        roleApi.edit(param).then(res => {
									this.$message({
										type: 'success',
										message: '编辑成功',
										duration: 1000,
						                onClose: () => {
						                    this.backToPage('/user-mng/role/list', { refresh: true });
						                }
									})
						        });
						    }
						});
						break;

					case '返回':
						this.backToPage('/user-mng/role/list');
						break;
                }
            },
            openDialog() {
                this.getPermissions().then(() => {
                    this.$refs.popupTable.show();
                })
            },
            getPermissions(currentPage, nameVal) {
                return new Promise((resolve, reject) => {
                    const obj = {
                    	permissionName: nameVal || '',
                    	pageNumber: currentPage || 1
                    }

                    permissionPage(obj).then(res => {
                        this.tableData = res.content;
                        this.total = Number(res.total);
                        resolve();
                    }).catch(() => {
                        reject();
                    })
                })
            },
			handleCurrentChange(val) {
                this.getPermissions(val.currentPage, val.searchVal);
			},
            handleConfirm(val) {
                this.getPermissions(1, val);
            },
            delInfo(index) {
                this.$confirm('此操作将删除该记录, 是否继续？', '提示', {
                	showClose: false,
                	type: 'warning'
                })
                	.then(() => {
                		this.$message({
                            type: 'success',
                            message: '操作成功',
                            duration: 1000,
                            onClose: () => {
                                this.tableDataPermissions.splice(index, 1);
                            }
                        });
                	})
                	.catch(() => {});
            },
			selectConfirm(data) {
				if (data && data.length > 0) {
					for (let item of data) {
						if (JSON.stringify(this.tableDataPermissions).includes(item.code)) {
							return this.$message.error(`${item.name}已添加！`)
						}
					}
					this.tableDataPermissions = this.tableDataPermissions.concat(data);
				}
				this.$refs.popupTable.close();
			}
        }
    };
</script>
