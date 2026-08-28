<template>
  <el-table :data="list" style="width: 100%; padding-top: 15px">
    <el-table-column label="Order_No" min-width="200">
      <template slot-scope="scope">
        {{ scope.row.order_no | orderNoFilter }}
      </template>
    </el-table-column>
    <el-table-column label="Price" width="195" align="center">
      <template slot-scope="scope">
        ¥{{ scope.row.price | toThousandFilter }}
      </template>
    </el-table-column>
    <el-table-column label="Status" width="100" align="center">
      <template slot-scope="{ row }">
        <el-tag :type="row.status | statusFilter">
          {{ row.status }}
        </el-tag>
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
// import { transactionList } from "@/api/remote-search";

export default {
  filters: {
    statusFilter(status) {
      const statusMap = {
        success: "success",
        pending: "danger",
      };
      return statusMap[status];
    },
    orderNoFilter(str) {
      return str.substring(0, 30);
    },
    toThousandFilter(val) {
      return val;
    }
  },
  data() {
    return {
      list: null,
    };
  },
  created() {
    this.fetchData()
  },
  methods: {
    fetchData() {
      const items = [
        {
          order_no: "D057fbbC-815C-c8bA-25b9-FFf61CbcB4Ae",
          timestamp: 239501610580,
          username: "Timothy Rodriguez",
          price: 1334.17,
          status: "success",
        },
        {
          order_no: "DB7cae05-c3f0-9BDE-cC7d-b8c1EAccdCEb",
          timestamp: 239501610580,
          username: "Deborah Wilson",
          price: 14301.42,
          status: "success",
        },
        {
          order_no: "6c7e6741-0e4d-aB4a-83CD-8fBbCbDed4Be",
          timestamp: 239501610580,
          username: "Larry Taylor",
          price: 8627.3,
          status: "success",
        },
        {
          order_no: "5DC55e4d-3930-5c4F-4ccd-B9A27d628B08",
          timestamp: 239501610580,
          username: "Maria Martin",
          price: 14259.7,
          status: "success",
        },
        {
          order_no: "d9dcE29d-D32F-Caee-3DDB-BCc59b7a11C0",
          timestamp: 239501610580,
          username: "Larry Smith",
          price: 8352.6,
          status: "success",
        },
        {
          order_no: "FBDeE792-8f61-AD6e-fA7e-3A6fbf28FDfD",
          timestamp: 239501610580,
          username: "Amy Walker",
          price: 1749.1,
          status: "success",
        },
        {
          order_no: "0d3BE75A-bDfB-Ff1e-Bc8b-cb8f6cEA8Cd5",
          timestamp: 239501610580,
          username: "Kenneth White",
          price: 1885.5,
          status: "pending",
        },
        {
          order_no: "9acFA473-c838-F215-72f7-5b2381FffEC7",
          timestamp: 239501610580,
          username: "Mark Thomas",
          price: 2504.58,
          status: "pending",
        },
        {
          order_no: "6AD85e97-39b8-fAcD-FE6f-fFFFeF597fFc",
          timestamp: 239501610580,
          username: "Linda Jones",
          price: 14061.13,
          status: "pending",
        },
        {
          order_no: "5D53cA3c-B7DB-3B46-D9FF-A561E4E41eF5",
          timestamp: 239501610580,
          username: "Helen Jones",
          price: 12059.88,
          status: "pending",
        },
        {
          order_no: "c65Ae1E1-Ce7c-CcEA-2DCb-d84cb37eB6F3",
          timestamp: 239501610580,
          username: "Angela Lewis",
          price: 7580.4,
          status: "success",
        },
        {
          order_no: "5c5EE263-Daff-8ccF-FfBa-f5Ade7FB7eB2",
          timestamp: 239501610580,
          username: "Sharon Johnson",
          price: 14635.5,
          status: "pending",
        },
        {
          order_no: "cbe83BcA-dA5D-0E4D-e037-F168D1e04B1A",
          timestamp: 239501610580,
          username: "Jeffrey Lewis",
          price: 2002.7,
          status: "pending",
        },
        {
          order_no: "BAE2D3B2-1Af5-eECf-085a-Fb33A5BD20FA",
          timestamp: 239501610580,
          username: "George White",
          price: 11792,
          status: "pending",
        },
        {
          order_no: "f78555Fb-73F9-BbAF-FdF7-e63d23Ab83C6",
          timestamp: 239501610580,
          username: "George Thompson",
          price: 3888,
          status: "pending",
        },
        {
          order_no: "Cde426d1-a3A3-7D7C-fb7F-3651fe27b7De",
          timestamp: 239501610580,
          username: "Lisa Perez",
          price: 9477,
          status: "success",
        },
        {
          order_no: "b7c46f97-6Dbb-b9fd-CCCA-8cECFD3f0Af2",
          timestamp: 239501610580,
          username: "Scott Harris",
          price: 8476.4,
          status: "pending",
        },
        {
          order_no: "e3D76deF-4BfC-644d-5c6A-7f2a3F34FE0d",
          timestamp: 239501610580,
          username: "Mark Miller",
          price: 12001.2,
          status: "success",
        },
        {
          order_no: "afdD8A29-9Be9-b523-bbEf-D3fBeCDA6c9A",
          timestamp: 239501610580,
          username: "Jessica Lee",
          price: 4693.3,
          status: "pending",
        },
        {
          order_no: "08cd8E3e-e7B8-5E68-E9B4-7A5e8De857A4",
          timestamp: 239501610580,
          username: "Jason Davis",
          price: 12754.81,
          status: "pending",
        },
      ];
      this.list = items.slice(0, 8);
      // transactionList().then(response => {
      //   this.list = response.data.items.slice(0, 8)
      // })
    },
  },
};
</script>
