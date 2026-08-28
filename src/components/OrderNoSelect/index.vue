<template>
    <div class="">
        <el-input type="text" placeholder="请选择工单号" :readonly="true" v-model="inputVal">
            <i slot="prefix" class="el-input__icon el-icon-circle-close pointer" v-if="isClear" @click="clearInput"></i>
            <el-button slot="append" icon="el-icon-search" @click="openPopup"></el-button>
        </el-input>

        <popup-table
            ref="popupTable"
            rowKey="lineKey"
            placeholder="请输入工单号"
            title="选择工单号"
            :width="1000"
            :tableData="tableData"
            :labelData="{index: '编号', order_no: '生产工单号',item_code: '物料编码', item_name: '物料名称', item_specs: '物料规格', customer_alias: '甲方简称',customer_code: '甲方编码',plan_qty: '任务数量',complete_qty: '完成数量',  }"
            :total="total"
            :toBody="true"
            @currentChange="currentChange"
            @searchConfirm="handleConfirm"
            @rowClick="handleRowClick"
        ></popup-table>
    </div>
</template>

<script>
    // import { procOrderPage,procOrderPageOver } from '@/api/materials';
    import * as api from '@/api/materials';
    import PopupTable from '@/components/PopupTable';
    export default {
        name: 'OrderNoSelect',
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
            },
            ispicking: {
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
                // let result;
                // this.getFormInfo(this.$parent,val => result = val);
                // console.log('result :>> ', result);
                // if(!result || result == undefined) {
                //     this.$message.error('请先选择仓库'); 
                // } else {
                    await this.procOrderPage();
                    this.$refs.popupTable.show();
                // }
            },
            // getFormInfo(data,callback){
            //     if(!data.warehouse_id) {
            //       this.getFormInfo(data.$parent,callback);
            //     }else{
            //       callback(data.warehouse_id)
            //     }
            // },
            procOrderPage(currentPage, searchVal) {
                let requestUrl = '';
                if(this.ispicking) {
                    requestUrl = api.procOrderPage;
                } else {
                    requestUrl = api.procOrderPageOver;
                }
                return new Promise((resolve, reject) => {
                    requestUrl({
                        order_no: searchVal || '',
                        pageNumber: currentPage || 1,
                    }).then(res => {
                        for (let i in res.content) {
                            // res[i].lineKey = res.content[i].id + (new Date()).getTime();
                        	res.content[i].index = Number(i) + 1;
                            // res[i].hasChildren = true
                        }

                        // res = res.length > 20 ? res.slice((this.currentPage - 1) * 20, this.currentPage * 20) : res;
                        this.tableData = res.content;
                        this.total = res.total;
                        resolve();
                    }).catch(() => {
                        reject()
                    })
                })
            },
            currentChange(val) {
                this.currentPage = val.currentPage;
                this.procOrderPage(this.currentPage,val.searchVal);
            },
            handleConfirm(val) {
                this.currentPage = 1,
                this.procOrderPage(1, val);
            },
            handleRowClick(row) {
                this.inputVal = row.order_no;
                this.$emit('clickLine', row);
                this.$refs.popupTable.close();
            },
        }
    }
</script>
