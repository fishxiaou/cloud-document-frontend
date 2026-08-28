<template>
  <div class="tree-page app-content">
    <el-tree
      ref="tree"
      lazy
      class="nav"
      highlight-current
      node-key="id"
      :indent="8"
      :expand-on-click-node="false"
      :default-expanded-keys="[0]"
      :current-node-key="0"
      :props="{ label: 'orgName', isLeaf: 'leaf' }"
      :load="loadNode"
      @node-click="nodeClick"
    >
    <span class="ellipsis" slot-scope="{node}">
      <span :title="node.label">{{node.label}}</span>
    </span>
    </el-tree>

    <list-area
      ref="listTable"
      class="table"
      :input="inputObj"
      :table="tableObj"
      @input="handleInput"
      @table="handleTable"
    >
      <template #enabled="enabledSlotProps">
        <span
          :style="{
            color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949',
          }"
        >
          {{ enabledSlotProps.row.enabled ? "启用" : "停用" }}
        </span>
      </template>
      <template #bizType="bizTypeSlotProps">
				<span>{{ computedtype(bizTypeSlotProps.row.bizType) }}</span>
			</template>
    </list-area>

    <el-dialog
      width="600px"
      :visible.sync="visibleDialog"
      @closed="closeDialog"
    >
      <title-area slot="title" :title="title"></title-area>
      <el-form
        ref="form"
        label-position="top"
        :model="formInfo"
        :rules="formRules"
        class="inline-form"
      >
        <el-form-item>
          <el-form-item label="机构编码" prop="orgCode">
            <el-input
              type="text"
              placeholder="请输入机构编码"
              v-model="formInfo.orgCode"
            ></el-input>
          </el-form-item>

          <el-form-item label="机构名称" prop="orgName">
            <el-input
              type="text"
              placeholder="请输入机构名称"
              v-model="formInfo.orgName"
            ></el-input>
          </el-form-item>
        </el-form-item>

        <el-form-item>
          <el-form-item label="是否启用">
            <el-switch v-model="formInfo.enabled"></el-switch>
          </el-form-item>
          <el-form-item label="上级机构">
            <el-input
              :value="formInfo.parent"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>
        </el-form-item>

        <el-form-item>
          <el-form-item label="联系人">
            <el-input v-model="formInfo.contacts"></el-input>
          </el-form-item>
          <el-form-item label="联系方式">
            <el-input v-model="formInfo.contactNumber"></el-input>
          </el-form-item>
        </el-form-item>

        <!-- <el-form-item>
          <el-form-item label="类型">
            <el-select
              style="width: 100%"
              placeholder="请选择类型"
              v-model="formInfo.bizType"
            >
              <el-option
                v-for="(item, index) in orgBizTypeDictList"
                :key="index"
                :label="item.dictName"
                :value="item.dictCode"
                :disabled="item.disabled"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-form-item> -->

        <el-form-item v-if="formInfo.id">
          <el-form-item label="创建人">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.createBy"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>

          <el-form-item label="创建时间">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.createTime"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>
        </el-form-item>

        <el-form-item v-if="formInfo.id">
          <el-form-item label="更新人">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.updateBy"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>

          <el-form-item label="更新时间">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.updateTime"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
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
let __selected = null;
import ListArea from "@/components/ListArea";
import * as dictApi from "@/api/dict";
import * as orgApi from "@/api/org";
export default {
  name: "Org",
  components: {
    ListArea,
  },
  data() {
    return {
      inputObj: {
        input: ["机构名称", "机构编码"],
      },
      tableObj: {
        tableData: [],
        btn: ["添加", "编辑"],
        isPagination: false,
        column: [
          {
            label: "机构名称",
            field: "orgName",
            notSort: true,
          },
          {
            label: "机构编码",
            field: "orgCode",
            notSort: true,
          },
          {
            label: "是否启用",
            field: "enabled",
            notSort: true,
          },
          {
            label: "类型",
            field: "bizType",
            notSort: true,
          },
          {
            label: "联系人",
            field: "contacts",
            notSort: true,
          },
          {
            label: "联系电话",
            field: "contactNumber",
            notSort: true,
          },
        ],
      },
      checked: [],
      title: "",
      visibleDialog: false,
      orgId: 0,
      orgName: "",
      orgCode: "",
      formInfo: {
        id: 0,
        orgName: "",
        orgCode: "",
        parentId: 0,
        parent: "",
        enabled: true,
        contacts: "",
        contactNumber: "",
        createTime: "",
        createBy: "",
        updateTime: "",
        updateBy: "",
      },
      formRules: {
        orgName: [
          { required: true, trigger: "blur", message: "机构名称不能为空！" },
        ],
        orgCode: [
          { required: true, trigger: "blur", message: "机构编码不能为空！" },
        ],
      },
      // orgBizTypeDictList: [],
    };
  },
  async mounted() {
    this.$refs.listTable.border = false;
    // this.orgBizTypeDictList = await dictApi.list({
		// 	parentDictCode: "org:bizType",
		// });
  },
  methods: {
    // computedtype(val){
		// 	return this.orgBizTypeDictList.find(v => v.dictCode == val)?.dictName || '';
		// },
    loadNode(node, resolve) {
      if (node.level === 0) {
        resolve([
          {
            id: 0,
            orgName: "机构管理",
          },
        ]);
      }
      if (node.level === 1) {
        this.orgId = 0;
        this.orgList().then((res) => {
          this.tableObj.tableData = res;
          const data = res.map((org) => {
            return {
              id: org.id,
              orgName: org.orgName,
            };
          });
          __selected = "机构管理";
          resolve(data);
        });
      }
      if (node.level >= 2) {
        this.orgId = node.data.id;
        this.orgList().then((res) => {
          const data = res.map((org) => {
            return {
              id: org.id,
              orgName: org.orgName,
            };
          });
          resolve(data);
        });
      }
    },
    nodeClick(data) {
      __selected = data.orgName;
      this.orgId = data.id;
      this.orgList().then((res) => {
        this.tableObj.tableData = res;
      });
    },
    orgList() {
      return new Promise(async (resolve) => {
        const obj = {
          orgName: this.orgName,
          orgCode: this.orgCode,
          parentId: this.orgId ?? 0,
        };
        let res = null;
        res = await orgApi.list(obj);
        resolve(res.content);
      });
    },
    closeDialog() {
      // 关闭弹出清空数据
      this.$refs.form.clearValidate();
      const whiteList = ["parent"];
      for (let key in this.formInfo) {
        if (!whiteList.includes(key)) this.formInfo[key] = "";
      }
    },
    async openDialog(obj) {
      const type = typeof obj === "number" ? obj : obj.type;
      switch (type) {
        case 0:
          this.title = "新增机构信息";
          this.visibleDialog = true;
          this.formInfo.enabled = true;
          this.formInfo.parent =
            typeof obj === "number" ? __selected : obj.data.orgName;
          if (typeof this.formInfo.id === "number") delete this.formInfo.id;
          this.formInfo.parentId =
            obj && obj.data.id ? obj.data.id : this.orgId;
            let temp = await dictApi.list({
              parentDictCode: "org:bizType",
            });
            // this.orgBizTypeDictList = temp.filter(v => { return v.dictCode != 'org:bizType:3' && v.dictCode != 'org:bizType:4' && v.dictCode != 'org:bizType:2'});
          break;

        case 1:
          this.formInfo.parent = __selected;
          orgApi.detail(obj.data.id).then((res) => {
            this.title = "编辑机构信息";
            this.visibleDialog = true;
            this.formInfo = Object.assign({}, this.formInfo, res);
            this.formInfo.enabled = !!res.enabled;
          });
          // this.orgBizTypeDictList = await dictApi.list({
          //   parentDictCode: "org:bizType",
          // });
          // this.orgBizTypeDictList.forEach(v => {
          //   if(v.dictCode == 'org:bizType:2' || v.dictCode == 'org:bizType:3' || v.dictCode == 'org:bizType:4'){
          //     v.disabled = true
          //   }
          // })
          break;
      }
    },
    submit() {
      this.$refs.form.validate((valid) => {
        if (valid === false) return;
        if (this.formInfo.hasOwnProperty("parent")) delete this.formInfo.parent;
        this.formInfo.enabled = !!this.formInfo.enabled ? 1 : 0;
        switch (this.title) {
          case "新增机构信息":
            orgApi.add(this.formInfo).then(() => {
              this.$message({
                type: "success",
                message: "操作成功",
                duration: 1000,
                onClose: () => {
                  this.visibleDialog = false;
                  this.orgList().then((res) => {
                    this.tableObj.tableData = res;
                  });
                },
              });
            });
            break;

          case "编辑机构信息":
            orgApi.edit(this.formInfo).then(() => {
              this.$message({
                type: "success",
                message: "操作成功",
                duration: 1000,
                onClose: () => {
                  this.visibleDialog = false;
                  this.orgList().then((res) => {
                    this.tableObj.tableData = res;
                  });
                },
              });
            });
            break;
        }
        this.formInfo.enabled = !!this.formInfo.enabled;
      });
    },
    handleInput(data) {
      if (data === "add") {
        this.openDialog(0);
      } else {
        this.orgName = data.input[0].value;
        this.orgCode = data.input[1].value;
        this.orgList().then((res) => {
          this.tableObj.tableData = res;
        });
      }
    },
    handleTable(obj) {
      if (obj.type === "btn") this.openDialog(obj.data);
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/styles/tree.scss";
$border: 1px solid #dfe6ec;
::v-deep .el-table {
  &::before {
    display: none;
  }
  td {
    border: none;
  }
  th {
    border-right: $border;
    border-top: $border;
    &:first-child {
      border-left: $border;
    }
  }
}
.ellipsis{
  overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
</style>