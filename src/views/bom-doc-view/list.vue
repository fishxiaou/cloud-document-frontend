<template>
  <div>
    <div class="display-align-center" style="margin-bottom: 10px">
      <el-input
        type="text"
        placeholder="请输入单号"
        class="search-input"
        v-model="orderNo"
        @keyup.enter.native="getPage(true)"
      />
      <el-input
        type="text"
        placeholder="请输入物料编码"
        class="search-input"
        v-model="itemCode"
        @keyup.enter.native="getPage(true)"
      />
      <el-button type="primary" icon="el-icon-search" @click="getPage(true)"
        >搜索</el-button
      >
    </div>
    <el-table default-expand-all :data="tableObj.tableData">
      <el-table-column label="单号" prop="orderNo"> </el-table-column>
      <el-table-column label="组件料号" prop="factoryCode"> </el-table-column>
      <!-- <el-table-column type="expand">
        <template slot-scope="scope">
          <el-table :data="scope.row.orderItems" style="font-size: 10px">
            <el-table-column label="物料编码" prop="itemCode"></el-table-column>
            <el-table-column label="物料名称" prop="itemName"></el-table-column>
            <el-table-column label="操作" width="100">
                <template slot-scope="scope1">
                  <el-button @click="navigateToDocView(scope.row.orderNo, scope1.row)" type="text" size="small">图纸查看</el-button>
                </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table-column> -->
      <el-table-column label="时间" prop="orderCreateTime"> </el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button @click="navigateToDocView(scope.row.orderNo)" type="text" size="small">图纸查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
			background
			@current-change="handleCurrentChange"
			:current-page="currentPage"
			:page-size="20"
			layout="total, prev, pager, next, jumper"
			:total="Number(tableObj.total)"
		></el-pagination>
  </div>
</template>

<script>
import { page } from "@/api/bom-doc-view";

export default {
  name: "bomDocViewList",
  data() {
    return {
      inputObj: {
        input: ["单号", "物料编码"],
        isAdd: false,
      },
      tableObj: {
        total: 0,
        tableData: [],
        lazy: true,
        isSelect: false,
        rowKey: "id",
        column: [
          {
            label: "单号",
            field: "orderNo",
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
      visibleDialog: false,
      orderNo: "",
      itemCode: "",
    };
  },
  mounted() {
    this.getPage();
  },
  methods: {
    getPage(isSearch) {
      if (isSearch) this.currentPage = 1;
      const obj = {
        pageNumber: this.currentPage,
        pageSize: 20,
        outOrderNo: this.orderNo,
        itemCode: this.itemCode,
      };
      
      page(obj).then((res) => {
        this.tableObj.tableData = res.content;
        this.tableObj.total = res.total;
      });
    },
    handleCurrentChange(val) {
			this.currentPage = val;
			this.getPage();
		},
    navigateToDocView(orderNo, row) {
      this.$router.push({
        path: '/file/fileAdmin/XXfile',
        query: {
          itemCode: (row || {}).itemCode, orderNo, orderType: '1009'
        },
      });
    },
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
