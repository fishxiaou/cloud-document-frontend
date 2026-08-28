<template>
    <div class="inline-block">
        <el-input type="text" placeholder="请选择机构" :readonly="true" v-model="inputVal">
            <i slot="prefix" class="el-input__icon el-icon-circle-close pointer" v-if="isClear" @click="clearInput"></i>
            <el-button slot="append" icon="el-icon-search" @click="openPopup"></el-button>
        </el-input>

        <popup-table
            ref="popupTable"
            rowKey="lineKey"
            placeholder="请输入机构名称"
            title="选择机构"
            :tableData="tableData"
            :labelData="{index: '编号', orgName: '机构名称', orgCode: '机构编码'}"
            :total="total"
            :lazyFun="handleLazyFun"
            :toBody="true"
            @currentChange="currentChange"
            @searchConfirm="handleConfirm"
            @rowClick="handleRowClick"
        ></popup-table>
    </div>
</template>

<script>
    import { page as orgPage, list as orgList } from '@/api/org';
    import PopupTable from '@/components/PopupTable';
    export default {
        name: 'OrgSelect',
        props: {
            type: {
                type: Number,
                default: 0,
            },
            searchVal: {
                type: String,
                default: '',
            },
            isClear: {
                type: Boolean,
                default: true
            }
        },
        components: {
            PopupTable
        },
        data() {
            return {
                inputVal: this.searchVal,
                tableData: [],
                total: 0,
                currentPage: 1,
            }
        },
        watch: {
            searchVal(val) {
                this.inputVal = val;
            }
        },
        methods: {
            clearInput() {
                this.inputVal = '';
                this.$emit('clearInput');
            },
            async openPopup() {
                switch (this.type) {
                    case 0:
                        await this.getOrgList();
                        break;

                    case 1:
                        await this.findOrg();
                        break;
                }
                this.$refs.popupTable.show();
            },
            getOrgList(currentPage, searchVal) {
                return new Promise((resolve, reject) => {
                    orgList({
                        orgName: searchVal || '',
                        pageNumber: currentPage || 1,
                        // parentId: '0',
                    }).then(res => {
                        for (let i in res) {
                            res[i].lineKey = res[i].id;
                        	res[i].index = Number(i) + 1;
                            res[i].hasChildren = true
                        }

                        res = res.length > 20 ? res.slice((this.currentPage - 1) * 20, this.currentPage * 20) : res;
                        this.tableData = res;
                        this.total = res.length;
                        resolve()
                    }).catch(() => {
                        reject()
                    })
                })
            },
            findOrg(currentPage, searchVal) {
                return new Promise((resolve, reject) => {
                    orgPage({
                        orgName: searchVal || '',
                        pageNumber: currentPage || 1,
                        // parentId: '0',
                    }).then(res => {
                        for (let i in res.content) {
                            res.content[i].lineKey = res.content[i].id;
                            res.content[i].index = Number(i) + 1;
                            res.content[i].hasChildren = true
                        }

                        this.tableData = res.content;
                        this.total = res.total;
                        resolve()
                    }).catch(() => {
                        reject()
                    })
                })
            },
            currentChange(val) {
                this.currentPage = val.currentPage;
            },
            handleConfirm(val) {
                this.currentPage = 1,
                this.getOrgList(1, val);
            },
            handleLazyFun(obj) {
                return new Promise((resolve, reject) => {
                    orgList({parentId: obj.id, pageSize: 200}).then(res => {
                    	for (let i in res) {
                            res[i].lineKey = res[i].id;
                    		res[i].index = Number(i) + 1
                    		res[i].hasChildren = true
                    	}
                    	resolve(res)
                    }).catch(() => {
                        reject()
                    })
                })
            },
            handleRowClick(row) {
                this.inputVal = row.orgName;
                this.$emit('clickLine', row);
                this.$refs.popupTable.close();
            },
        }
    }
</script>
