<template>
  <div>
    <div class="display-align-center" style="margin-bottom: 10px">
      <el-input
        type="text"
        placeholder="请输入采购单号"
        class="search-input"
        v-model="orderNo"
        :readonly="externalParams && !!externalParams.orderno || externalParams && externalParams.path == '30014' "
        @keyup.enter.native="getPage(true)"
      />
      <el-input
        type="text"
        placeholder="请输入物料编码"
        class="search-input"
        v-model="itemCode"
        :readonly="externalParams && !!externalParams.orderno || externalParams && externalParams.path == '30014' "
        @keyup.enter.native="getPage(true)"
      />
      <el-button type="primary" icon="el-icon-search" @click="getPage(true)"
        >搜索</el-button
      >
      <el-button
        style="margin-left: 10px"
        type="primary"
        icon="el-icon-check"
        @click="receiptConfirm"
        >确认</el-button
      >
      <el-button
        style="margin-left: 10px"
        type="primary"
        icon="el-icon-check"
        @click="downloadAllBeforeProcess"
        >批量下载</el-button
      >
    </div>
    <el-table default-expand-all :header-cell-class-name="e => {return topSelectAll(e,tableObj.tableData)}" :data="tableObj.tableData" @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="55">
      </el-table-column>
      <el-table-column type="expand">
        <template slot-scope="scope">
          <el-table :data="scope.row.orderItems" :header-cell-class-name="e => {return selectAll(e,scope.row.orderItems)}" style="font-size: 10px" @selection-change="e => {handleChildrenSelectionChange(e, scope.row)}">
            <!-- <el-table-column type="expand">
              <template slot-scope="props">
                <el-table
                  :data="props.row.attachs"
                  border
                  v-if="props.row.attachs.length > 0"
                  @selection-change="e => {handleChildrenSelectionChange(e, props.row)}"
                
                    <el-table-column fixed  type="selection"></el-table-column>
                    <el-table-column fixed prop="storageObjectName" label="图纸" ></el-table-column>
                    <el-table-column fixed prop="storageObjectVersion" label="版本" ></el-table-column>
                    <el-table-column fixed prop="storageObjectSuffix" label="文档格式" ></el-table-column>
                    <el-table-column fixed prop="objStatus" label="图纸状态" ></el-table-column>
                    <el-table-column fixed prop="download" label="是否可下载" >
                        <template slot-scope="attach">
                        <span>{{ attach.row.download == 1 ? '是' : '否' }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column fixed="right" label="操作" width="100">
                        <template slot-scope="scope">
                        <el-button
                            @click="
                            handleTable({
                                data: {
                                ...scope.row,
                                type: 0,
                                },
                                type: 'btn',
                            })
                            "
                            type="text"
                            size="small"
                            >预览 </el-button
                        >
                        <el-button
                            type="text"
                            size="small"
                            v-if="scope.row.download == 1"
                            @click="
                            handleTable({
                                data: {
                                ...scope.row,
                                type: 1,
                                },
                                type: 'btn',
                            })
                            "
                            >下载</el-button
                        >
                        </template>
                    </el-table-column>
                </el-table>
              </template>
            </el-table-column> -->
            <el-table-column type="selection" :selectable="checkSelect"></el-table-column>
            <el-table-column label="物料编码" prop="itemCode"></el-table-column>
            <el-table-column label="物料名称" prop="itemName"></el-table-column>
            <el-table-column  prop="storageObjectName" label="图纸" ></el-table-column>
            <el-table-column  prop="storageObjectVersion" label="版本" ></el-table-column>
            <el-table-column  prop="storageObjectSuffix" label="文档格式" ></el-table-column>
            <el-table-column  prop="storageObjectStatus" label="图纸状态" ></el-table-column>
            <el-table-column  prop="download" label="是否可下载" >
                <template slot-scope="attach">
                    <span>{{ attach.row.download == 1 ? '是' : '否' }} <span :style="{ color: attach.row.downloaded == 1 ? '#13ce66' : '#ff4949'}">({{attach.row.downloaded === 1 ? '已下载' : '未下载'}})</span></span>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
                <template slot-scope="scope1" v-if="scope1.row.storageObjectId">
                <el-button
                    v-if="previewFileType.includes(scope1.row.storageObjectSuffix)"
                    @click="
                    handleTable({
                        data: {
                        ...scope1.row,
                        type: 0,
                        },
                        type: 'btn',
                    })
                    "
                    type="text"
                    size="small"
                    >预览 </el-button
                >
                <el-button
                    type="text"
                    size="small"
                    v-if="scope1.row.download == 1"
                    @click="
                    handleTable({
                        data: {
                        ...scope1.row,
                        type: 1,
                        },
                        type: 'btn',
                    }, scope.$index)
                    "
                    >下载</el-button
                >
                </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table-column>
      <el-table-column label="采购单号" prop="orderNo"> </el-table-column>
      <el-table-column label="服务商编码" prop="vendorCode"> </el-table-column>
      <el-table-column label="服务商名称" prop="vendorName"> </el-table-column>
      <el-table-column label="接收状态" prop="receiptStatus">
         <template slot-scope="scope">
            <span :style="{ color: scope.row.receiptStatus == 1 ? '#13ce66' : '#ff4949'}">{{ scope.row.receiptStatus == 1 ? '已接收' : '待接收' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="时间" prop="orderCreateTime"> </el-table-column>
    </el-table>
    <el-pagination
			background
			@current-change="handleCurrentChange"
			:current-page="currentPage"
			:page-size="20"
			layout="total, prev, pager, next, jumper"
			:total="Number(tableObj.total)"
		></el-pagination>
    <el-image-viewer
      v-show="showViewer"
      :z-index="3000"
      :on-close="closeViewr"
      :url-list="[previewUrl]"
    />
    <div class="mask" v-if="isPercentage">
        <div class="progress">
            <span>图纸批量下载中 </span>
            <el-progress style="width: 100%;" :percentage="percentage" :color="'#409eff'" :format="format"></el-progress>
        </div>
    </div>
  </div>
</template>

<script>
import { list, storageObjectDetail, confirmBatch } from "@/api/purchaseOrder";
import * as storageApi from "@/api/storage";
import ElImageViewer from "element-ui/packages/image/src/image-viewer";
import { deepClone } from '@/utils/common-utils';
import { mapGetters } from "vuex";
import taskToQueue from '@/mixins/taskToQueue';
import fileDownload from '@/mixins/fileDownload';
import Cookies from "js-cookie";


let __select = [];

export default {
  name: "purchaseOrderList",
  components: {
    ElImageViewer,
  },
  mixins: [ fileDownload , taskToQueue],
  data() {
    return {
      inputObj: {
        input: ["采购单号", "物料编码"],
        isAdd: false,
      },
      tableObj: {
        total: 0,
        tableData: [],
        btn: ["预览", "下载"],
        lazy: true,
        isSelect: false,
        lazyFun: this.load,
        rowKey: "id",
        column: [
          {
            label: "采购单号",
            field: "orderNo",
            notSort: true,
          },
          {
            label: "服务商编码",
            field: "vendorCode",
            notSort: true,
          },
          {
            label: "服务商名称",
            field: "vendorName",
            notSort: true,
          },
          {
            label: "接收状态",
            field: "receiptStatus",
            notSort: true,
          },
          {
            label: "时间",
            field: "orderCreateTime",
            notSort: true,
          },
        ],
      },
      sortData: [],
      currentPage: 1,
      title: "",
      visibleDialog: false,
      formInfo: {},
      nonFormInfo: {
        createTime: "",
        createBy: "",
        updateTime: "",
        updateBy: "",
      },
      orderNo: "",
      itemCode: "",
      showViewer: false,
      previewUrl: "",
      selectData: [],
      multipleSelection: [],
      percentage: 20,
      isPercentage: false,
      multipleSelectIndex: 0,
      previewFileType: ["gif", "png", "jpg", "jpeg","xls","xlsx","docx","doc","pdf", "ppt","pptx","dwg"],
    };
  },
  filters: {},
  computed: {
    ...mapGetters({
      externalParams: "externalParams",
    }),
  },
  mounted() {
    const { path, orderno, itemcode } = this.externalParams;
    const userInfo = Cookies.get('USER_INFO') ? JSON.parse(Cookies.get('USER_INFO')) : {};
    const itemCode = userInfo?.additionInfo?.itemCode;
    const orderNo = userInfo?.additionInfo?.orderNo;

    if(path === '30013' && itemcode && orderno) {
        this.orderNo = orderno;
        this.itemCode = itemcode;
    }else if(path === '30014' && orderNo) {
      this.orderNo = orderNo;
      this.itemCode = itemCode;
    }
    this.getPage();
  },
  methods: {
    handleSelectionChange(e){
      this.selectData = e;
    },
    load(tree) {
      return new Promise((resolve) => {
        list({ pageNumber: 1, pageSize: 20 }).then((res) => {
          for (let item of res) {
            item.hasChildren = true;
          }

          resolve(res);
        });
      });
    },
    handleInput(data) {
      if (data === "add") {
        // this.openDialog(2);
      } else {
        this.orderNo = data.input[0].value;
        this.itemCode = data.input[1].value;

        this.getPage(true);
      }
    },
    handleTable(obj,ind) {
      console.log(obj,ind);
      const { type, data } = obj;
      switch (type) {
        case "pagination":
          this.currentPage = data;
          this.getPage();
          break;

        case "sort":
          this.sortData = [
            {
              property: data.prop,
              asc: data.order === "ascending",
            },
          ];
          this.getPage();
          break;

        case "btn":
          this.openDialog(data, ind);
          break;

        case "select":
          __select = data;
          break;
      }
    },
    receiptConfirm() {
      if (this.selectData.length == 0) return this.$message.error("请选择数据");
      let ids = [];
      this.selectData.forEach((el) => {
        ids.push(el.id);
      });
      if (ids.length == 0) return this.$message.error("请选择数据");
      confirmBatch({ids: ids})
        .then((res) => {
          this.$message.success('确认成功');
          this.getPage(true);
        })
        .catch((err) => {
          
        });
    },
    getPage(isSearch) {
      if (isSearch) this.currentPage = 1;
      const obj = {
        pageNumber: this.currentPage,
        pageSize: 20,
        orderNo: this.orderNo,
        itemCode: this.itemCode,
      };
      if(this.externalParams.path === '30013') obj.equalSearchFlag = 1;
      list(obj).then((res) => {
        // res.map(item => item.hasChildren = true)
        this.tableObj.tableData = res.content;
        this.tableObj.total = res.total;
        this.selectData = res.content.filter(el => el.receiptStatus === 0)
        if(this.selectData.length && this.externalParams && this.externalParams.path === '30013' && this.externalParams.orderno) this.receiptConfirm()
      });
    },
    handleCurrentChange(val) {
			this.currentPage = val;
			this.getPage();
		},
    filterType(str) {
      let arr = [
        "doc",
        "docm",
        "docx",
        "docxf",
        "dot",
        "dotm",
        "dotx",
        "epub",
        "fodt",
        "fb2",
        "htm",
        "html",
        "mht",
        "odt",
        "oform",
        "ott",
        "oxps",
        "pdf",
        "rtf",
        "txt",
        "djvu",
        "xml",
        "xps",
      ];
      let arr1 = [
        "csv",
        "fods",
        "ods",
        "ots",
        "xls",
        "xlsb",
        "xlsm",
        "xlsx",
        "xlt",
        "xltm",
        "xltx",
      ];
      let arr2 = [
        "fodp",
        "odp",
        "otp",
        "pot",
        "potm",
        "potx",
        "pps",
        "ppsm",
        "ppsx",
        "ppt",
        "pptm",
        "pptx",
      ];

      let a = arr.filter((i) => i == str);
      let b = arr1.filter((i) => i == str);
      let c = arr2.filter((i) => i == str);
      if (a.length == 1) {
        return "word";
      } else if (b.length == 1) {
        return "cell";
      } else if (c.length == 1) {
        return "slide";
      }
    },
    openDialog(obj, ind) {
      const type = typeof obj === "number" ? obj : obj.type;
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
                } 
                else if (res.previewSuffix == 'dwg') {
                  return this.$message.error('格式有误');
                }  else if (res.previewSuffix == 'dxf') {
                  res.modeType = "view";
                  this.$router.push({
                      path: "/file/fileAdmin/dxfReview",
                      query: {
                          item: res,
                      },
                  });
                } else {
                  this.$router.push({
                    path: this.externalParams.path === '30013' ? "/file-view" : "/file/fileAdmin/edit",
                    query: {
                      item: res,
                    },
                  });
                }
            })
            break;

          case 1:
            // 下载
            // 废弃 checkDownload 接口
            if (obj.downloaded === 1){
                this.$confirm('当前图纸已经下载过，确定要重新下载吗？')
                .then(_ => {
                    storageApi.download(obj.storageObjectId).then((downloadRes) => {
                        this.downloadCallBack(downloadRes);
                    });
                })
                .catch(_ => {});
            } else {
                let targetInd = this.tableObj.tableData[ind].orderItems.findIndex(el => el.attachId === obj.attachId);
                storageApi.download(obj.storageObjectId).then((downloadRes) => {
                    this.tableObj.tableData[ind].orderItems[targetInd].downloaded = 1;
                    this.downloadCallBack(downloadRes);
                });
            }
            break;
        }
    //   });
    },
    closeViewr() {
      this.showViewer = false;
    },
    // 设置行是否可选
    checkSelectable(row, index) {
      return row.receiptStatus === 0;
    },
    topSelectAll({ columnIndex }, datas) {
        let result = datas.filter(el => el.receiptStatus === 0);
        if (columnIndex === 0) {
            return  !result.length ? "seltAllbtnDis" : '';
        }
    },
    // 全选控制
    selectAll({ columnIndex }, datas) {
        let result = datas.filter(el => el.storageObjectId);
        if (columnIndex === 0) {
            return  !result.length ? "seltAllbtnDis" : '';
        }
    },
    // 没有图纸 id  不可选
    checkSelect(row) {
        return row.storageObjectId;
    },
    // 去重
    uniqueObj (arr, fn) {
        return arr.reduce((acc, v) => {if (!acc.some(x => fn(v, x))) acc.push(v);return acc;}, [])
    },
    handleChildrenSelectionChange(val, parentNode) {
        // 合并去重,再根据 val 查出 父节点的差集,然后过滤
        let temp = [];

        this.multipleSelection = [...deepClone(val),...deepClone(this.multipleSelection)];
        let result = this.uniqueObj(this.multipleSelection, (a, b) => a.storageObjectId == b.storageObjectId);
    
        const difference =  parentNode.orderItems.filter(v => {
            return val.every(e => e.storageObjectId != v.storageObjectId);
        });
        // 获取差集的下标集合
        const target = difference.map(el => {
            return result.findIndex(v => v.storageObjectId === el.storageObjectId);
        })
        // 根据下标集合过滤选中数据
        result.forEach((el,ei) => {
            if(!target.includes(ei)){
                temp.push(el);
            }
        })
        this.multipleSelection = temp;
        console.log(this.multipleSelection,'this.multipleSelection');
    },
    format(val) {
        return `图纸${this.multipleSelection[this.multipleSelectIndex].storageObjectName}下载中`
    },
    async downloadAllBeforeProcess(){
      if(!this.multipleSelection.length) return this.$message.error('至少选择一条数据!');
      this.recursion();
      this.isPercentage = true;
      // 循环创建下载任务
      for(let i = 0; i < this.multipleSelection.length; i++) {
        let el = this.multipleSelection[i];
        // 添加到任务队列
        this.addTaskToQueue({ id: el.storageObjectId});
      }
      // 执行队列
      this.executeTaskQueue();
    },
    // 循环更新表格数据源的 downloaded
    recursion() {
        this.tableObj.tableData.forEach(el => {
            el.orderItems.forEach(j => {
                let res = this.multipleSelection.filter(v => v.storageObjectId === j.storageObjectId);
                if(res.length) {
                    this.$forceUpdate();
                    j.downloaded = 1;
                }
            })
        })
    }
  },
};
</script>

<style lang="scss" scoped>
.mask{
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,.3);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9;
}
.progress{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 40%;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    border-radius: 4px;
    padding: 10px;
    background: #fff;
    font-size: 16px;
    font-family: 'PingFangSC-regular';
    color: #606266;

    span{
        margin-bottom: 15px;
    }
}

::v-deep .seltAllbtnDis .cell {
    visibility: hidden;
}
</style>
