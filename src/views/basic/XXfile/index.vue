<template>
    <div style="width: 40%;margin: 20px auto;box-shadow: 0 0 6px rgb(218, 218, 240);height: calc(100vh - 80px);padding: 20px;border-radius: 4px;min-width: 640px; overflow:auto;">
        <div class="form-top" v-if="formData.showVendorInfoFlag">
            <title-area
                style="margin-bottom: 10px;"
                title="供应商信息"
            />
            <el-form label-position="left" inline :model="formData.vendorInfo" style="display: flex;align-items: center" v-if="formData.vendorInfo.vendorName || formData.vendorInfo.vendorCode">
                <el-form-item label="供应商名称" prop="vendorName" style="display: flex;align-items: center" v-if="formData.vendorInfo.vendorName">
                    <span>{{ formData.vendorInfo.vendorName }}</span>
                </el-form-item>
                <el-form-item label="供应商编码" prop="vendorCode" style="display: flex;align-items: center" v-if="formData.vendorInfo.vendorCode">
                    <span>{{ formData.vendorInfo.vendorCode }}</span>
                </el-form-item>
                <!-- <el-form-item label="用户名" prop="nickname">
                    <el-input v-model="formData.vendorInfo.nickname" readonly></el-input>
                </el-form-item> -->
            </el-form>
        </div>

        <div class="form-top" style="margin-top: 15px;" v-if="formData.showOrderFlag">
            <title-area
                style="margin-bottom: 10px"
                title="关联单据信息"
            />
            <el-form label-position="left" inline :model="formData.order" style="display: flex;align-items: center">
                <el-form-item label="单据类型" prop="orderTypeName" style="display: flex;align-items: center" >
                    <span>{{ formData.order.orderTypeName }}</span>
                </el-form-item>
                <el-form-item label="单据编号" prop="orderNo" style="display: flex;align-items: center" >
                    <span>{{ formData.order.orderNo }}</span>
                </el-form-item>
            </el-form>
        </div>
        <div class="form-top" style="margin-top: 15px;" v-if="formData.showOrderAttachsFlag">
            <title-area
                style="margin-bottom: 10px"
                title="关联附件"
            />
            <el-table
                :data="formData.order.attachs"
                row-key="id"
                border>
                <el-table-column
                    prop="storageObjectName"
                    label="图纸名称">
                </el-table-column>
                <el-table-column
                    prop="storageObjectTypeName"
                    label="图纸类型">
                </el-table-column>
                <!-- <el-table-column
                    prop="storageObjectDrawNo"
                    label="图号">
                </el-table-column> -->
                <el-table-column
                    prop="storageObjectVersion"
                    label="版本">
                </el-table-column>
                <el-table-column prop="download" label="是否可下载" >
                    <template slot-scope="attach">
                        <span>{{ attach.row.download == 1 ? '是' : '否' }} <span :style="{ color: attach.row.downloaded == 1 ? '#13ce66' : '#ff4949'}">({{attach.row.downloaded === 1 ? '已下载' : '未下载'}})</span></span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="操作">
                    <template slot-scope="scope">
                        <el-button
                            v-if="previewFileType.includes(scope.row.storageObjectSuffix)"
                            @click.native.prevent="viewRow(scope.row)"
                            type="text"
                            size="small">
                            查看
                        </el-button>
                        <el-button
                            @click.native.prevent="downloadRow(scope.row)"
                            type="text"
                            size="small">
                            下载
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <div class="form-top" style="margin-top: 15px;">
            <title-area
                style="margin-bottom: 10px"
                title="关联物料及图纸"
            />
            <el-table
                ref="itemTable"
                :data="formData.items"
                row-key="id"
                border
                default-expand-all
                >
                <el-table-column type="expand">
                    <template slot-scope="props">
                        <el-table v-bind:data="props.row.attachs">
                            <el-table-column
                                prop="storageObjectName"
                                label="图纸名称">
                            </el-table-column>
                            <el-table-column
                                prop="storageObjectTypeName"
                                label="图纸类型">
                            </el-table-column>
                            <!-- <el-table-column
                                prop="storageObjectDrawNo"
                                label="图号">
                            </el-table-column> -->
                            <el-table-column
                                prop="storageObjectVersion"
                                label="版本">
                            </el-table-column>
                            <el-table-column  prop="download" label="是否可下载" >
                                <template slot-scope="attach">
                                    <span>{{ attach.row.download == 1 ? '是' : '否' }} <span :style="{ color: attach.row.downloaded == 1 ? '#13ce66' : '#ff4949'}">({{attach.row.downloaded === 1 ? '已下载' : '未下载'}})</span></span>
                                </template>
                            </el-table-column>
                            <el-table-column
                                label="操作">
                                <template slot-scope="scope">
                                    <el-button
                                        v-if="previewFileType.includes(scope.row.storageObjectSuffix)"
                                        @click.native.prevent="viewRow(scope.row)"
                                        type="text"
                                        size="small">
                                        查看
                                    </el-button>
                                    <el-button
                                        @click.native.prevent="downloadRow(scope.row)"
                                        type="text"
                                        size="small">
                                        下载
                                    </el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </template>
                </el-table-column>
                <el-table-column v-if="pageReqData.orderType == '1009'"
                    prop="levelCode"
                    label="层次码">
                </el-table-column> 
                <el-table-column
                    prop="itemName"
                    label="物料名称"
                    sortable>
                </el-table-column>
                <el-table-column
                    prop="itemCode"
                    label="物料编码"
                    sortable>
                </el-table-column>
                <!-- <el-table-column
                    prop="itemDesc"
                    label="物料描述">
                </el-table-column> -->
                 <!-- 展开按钮列 -->
                 <el-table-column label="操作" width="100" v-if="pageReqData.orderType == '1009'">
                    <template #default="scope">
                    <el-button type="text" @click="handleExpand(scope.row, scope.$index)" v-if="!scope.row.expandFlag">{{ scope.row.expandFlag ? '' : '展开下级' }}</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <el-image-viewer
            v-show="showViewer"
            :z-index="3000"
            :on-close="closeViewr"
            :url-list="[previewUrl]"
            />
    </div>
</template>

<script>
import * as storageApi from "@/api/storage";
import ElImageViewer from "element-ui/packages/image/src/image-viewer";
import { deepClone } from '@/utils/common-utils'
import taskToQueue from '@/mixins/taskToQueue';
import fileDownload from '@/mixins/fileDownload';
import Cookies from "js-cookie";

export default {
    name: "XXFileList",
    components: {ElImageViewer},
    mixins: [ fileDownload , taskToQueue],
    data() {
        return {
            formData: {
                vendorInfo: {},
                order: {},
                items: []
            },
            pageReqData: {
                itemCode: '',
                docFilter: '',
                orderNo: '',
                orderType: '1001',
                
            },
            showViewer: false,
            lazyFlag: false,
            previewUrl: "",
            previewFileType: ["gif", "png", "jpg", "jpeg", "xls", "xlsx", "docx", "doc", "pdf", "ppt", "pptx"],
        };
    },
    mounted() {

    },
    activated() {

    },
    created(){
        const { itemCode, orderNo, orderType } = this.$route.query;
        const userInfo = Cookies.get('USER_INFO') ? JSON.parse(Cookies.get('USER_INFO')) : {};
        this.pageReqData.itemCode = userInfo?.additionInfo?.itemCode || itemCode;
        this.pageReqData.docFilter = userInfo?.additionInfo?.docFilter;
        this.pageReqData.orderNo = userInfo?.additionInfo?.orderNo || orderNo;
        this.pageReqData.orderType = userInfo?.additionInfo?.orderType || orderType;
        this.pageReqData.vendorCode = userInfo?.additionInfo?.vendorCode;
        this.pageReqData.vendorName = userInfo?.additionInfo?.vendorName;
        this.lazyFlag = this.pageReqData.orderType == '1009'
        this.reqData();
    },
    methods: {
        reqData() {
            const reqParam = deepClone(this.pageReqData);
            storageApi.storageObjectComplexCombination({
                ...reqParam
            })
                .then(res => {
                    let levelCodeIndex = 1
                    res.items.forEach(ele => {
                        if (this.lazyFlag) {
                            ele.childrenData = []
                            ele.loadChildrenFlag = false
                            // 如果有下级(hasChildrenFlag==true),则设置expandFlag=false，表示可以展开
                            ele.expandFlag = !ele.hasChildrenFlag
                        }
                        ele.levelCode = `1.${levelCodeIndex}`
                        ele.id = ele.id || (ele.levelCode + "__" + ele.itemCode);
                        levelCodeIndex++
                        ele.attachs = ele.attachs || [];
                        ele.attachs.forEach((el,ei) => {
                            el.id = ei;
                        })
                    })
                this.formData = res;
                this.formData.vendorInfo = this.formData.vendorInfo || {}
                this.formData.vendorInfo.vendorCode = this.pageReqData.vendorCode || '';
                this.formData.vendorInfo.vendorName = this.pageReqData.vendorName || '';
            })
        },
        loadItems(row, rowIndex) {
            if (!row.itemCode) {
                return;
            }
            const reqParam = {
                orderNo: "B" + row.itemCode,
                orderType: this.pageReqData.orderType,
                vendorCode: this.pageReqData.vendorCode,
                vendorName: this.pageReqData.vendorName,
                silentFlag: 1
            }
            storageApi.storageObjectComplexCombination(reqParam).then(res => {
                let levelCodeIndex = 1
                res.items.forEach(ele => {
                    if (this.lazyFlag) {
                        ele.childrenData = []
                        ele.loadChildrenFlag = false
                        // 如果有下级(hasChildrenFlag==true),则设置expandFlag=false，表示可以展开
                        ele.expandFlag = !ele.hasChildrenFlag
                    }
                    ele.levelCode = `${row.levelCode}.${levelCodeIndex}`
                    ele.id = ele.id || (ele.levelCode + "__" + ele.itemCode);
                    levelCodeIndex++
                    ele.attachs = ele.attachs || [];
                    ele.attachs.forEach((el,ei) => {
                        el.id = ei;
                    })
                })
                row.loadChildrenFlag = true
                row.expandFlag = true
                if (res && res.items && res.items.length > 0) {
                    row.childrenData = res.items
                    // 找到row所在的位置，在此位置追加数据
                    this.formData.items.splice(rowIndex + 1, 0, ...res.items)
                    // this.$nextTick(() => {
                    //     this.$refs.itemTable.toggleRowExpansion(row, false)
                    // })
                } else {
                    this.$message.warning(`物料${row.itemCode}没有下级`)
                }
            })
        },
        handleExpand(row, rowIndex) {
            if (!row.loadChildrenFlag) {
                this.loadItems(row, rowIndex)
            } else {
                row.expandFlag = true
            }
        },
        viewRow(row) {
            this.doDocAction(row, 0)
        },
        downloadRow(row) {
            this.doDocAction(row, 1)
        },
        doDocAction(obj, type) {
            switch (type) {
                case 0:
                    // 预览
                    storageApi.preview(obj.storageObjectId).then((res) => {
                        if (
                            res.previewSuffix == "jpg" ||
                            res.previewSuffix == "png" ||
                            res.previewSuffix == "jpeg"
                        ) {
                            this.previewUrl = res.url;
                            this.showViewer = true;
                        } else if ([ "xls", "xlsx", "docx", "doc", "pdf", "ppt", "pptx"].includes(res.previewSuffix)) {
                            res.modeType = "view";
                            this.$router.push({
                                path: "/file-view",
                                query: {
                                    item: res,
                                },
                            });
                        } else {
                            return this.$message.error('不支持该格式预览');
                        }
                    })
                    break;

                case 1:
                    // 下载
                    if (obj.downloaded === 1) {
                        this.$confirm('当前图纸已经下载过，确定要重新下载吗？')
                            .then(_ => {
                                storageApi.download(obj.storageObjectId).then((downloadRes) => {
                                    this.downloadCallBack(downloadRes);
                                });
                            })
                            .catch(_ => { });
                    } else {
                        
                        storageApi.download(obj.storageObjectId).then((downloadRes) => {
                            obj.downloaded = 1;
                            this.$forceUpdate();
                            this.downloadCallBack(downloadRes);
                        });
                        break;
                    }
            }
        },
        closeViewr() {
            this.showViewer = false;
        },
    },
};
</script>
