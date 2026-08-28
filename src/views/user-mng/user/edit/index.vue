<template>
  <div class="form-layout app-content">
    <div class="form-top">
      <title-area
        style="margin-bottom: 10px"
        title="用户信息"
        :btn="[
          { icon: 'ico_back', bg: '#304156', title: '返回' },
          { icon: 'ico_save', bg: '#304156', title: '保存' },
        ]"
        @clickBtn="submit"
      ></title-area>

      <el-form
        ref="form"
        label-position="top"
        :model="formInfo"
        class="line-form margin-line"
      >
        <el-form-item>
          <el-form-item
            label="用户名"
            prop="username"
            :rules="formRules.username"
          >
            <el-input
              type="text"
              placeholder="请输入内容"
              v-model="formInfo.username"
              :readonly="usernameReadOnly"
              :class="{ 'input_not-modify': usernameReadOnly }"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="用户姓名"
            prop="nickname"
            :rules="formRules.nickname"
          >
            <el-input
              type="text"
              placeholder="请输入内容"
              v-model="formInfo.nickname"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="密码"
            prop="password"
            :rules="formInfo.id ? { required: false } : formRules.password"
          >
            <el-input
              type="password"
              placeholder="请输入内容"
              v-model="formInfo.password"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="确认密码"
            prop="confirmPassword"
            :rules="formRules.confirmPassword"
          >
            <el-input
              type="password"
              placeholder="请输入内容"
              v-model="formInfo.confirmPassword"
            ></el-input>
          </el-form-item>
        </el-form-item>
        <el-form-item>
          <el-form-item label="手机号" prop="mobile" :rules="formRules.mobile">
            <el-input
              type="text"
              placeholder="请输入内容"
              v-model="formInfo.mobile"
            ></el-input>
          </el-form-item>
          <el-form-item label="性别">
            <el-radio-group v-model="formInfo.gender">
              <el-radio :label="0">未知</el-radio>
              <el-radio :label="1">男</el-radio>
              <el-radio :label="2">女</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="是否启用">
            <el-switch v-model="formInfo.enabled"></el-switch>
          </el-form-item>
          <!-- <el-form-item label="类型">
            <el-select
              style="width: 100%"
              placeholder="请选择类型"
              v-model="formInfo.bizType"
              @change="selectChange"
            >
              <el-option
                v-for="(item, index) in userBizTypeDictList"
                :key="index"
                :label="item.dictName"
                :value="item.dictCode"
              >
              </el-option>
            </el-select>
          </el-form-item> -->
        </el-form-item>
        <el-form-item>
          <el-form-item label="创建人" v-show="formInfo.id">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.createBy"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>
          <el-form-item label="创建时间" v-show="formInfo.id">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.createTime"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>

          <el-form-item label="更新人" v-show="formInfo.id">
            <el-input
              type="text"
              placeholder="系统自动生成"
              :value="formInfo.updateBy"
              :readonly="true"
              class="input_not-modify"
            ></el-input>
          </el-form-item>
          <el-form-item label="更新时间" v-show="formInfo.id">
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
    </div>

    <div class="mx-nav form-middle">
      <div
        class="mx-nav-item pointer"
        v-for="(item, index) in mxLine"
        :key="index"
        :class="{ 'mx-check': index === mxSelect }"
        @click="clickNav(index)"
      >
        {{ item }}
      </div>
    </div>

    <div class="form-bottom">
      <el-button
        style="margin: 10px 0"
        type="primary"
        size="mini"
        icon="el-icon-plus"
        v-if="mxSelect == 1 || mxSelect == 0"
        @click="openDialog"
        >新增</el-button
      >
      <el-table border :data="mxSelect == 2 ? tempTableData : tableData">
        <el-table-column type="index" width="50" label="序号"></el-table-column>
        <el-table-column
          v-for="(value, key, index) in labelList"
          :key="index"
          :label="value"
          :show-overflow-tooltip="true"
          :prop="key"
        >
          <template slot-scope="scope">
            <slot :name="key" :row="scope.row" v-if="key == 'defaultFlag'">
              <el-switch
                @change="changeSwitch(scope.row)"
                v-model="scope.row[key]"
                active-color="#13ce66"
                inactive-color="#ff4949"
              >
              </el-switch>
            </slot>
            <slot :name="key" :row="scope.row" v-else>
              <span>{{ scope.row[key] }}</span>
            </slot>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="50">
          <template slot-scope="scope" v-if="!scope.row.disabled">
            <btn-area
              :btn="['删除']"
              @clickBtn="delInfo(scope.$index)"
            ></btn-area>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <popup-table
      ref="popupTable"
      :title="title"
      :placeholder="placeholder"
      :tableData="tableDataList"
      :labelData="labelData"
      :total="total"
      :isSelect="isSelect"
      @currentChange="currentChange"
      @searchConfirm="handleConfirm"
      @selectConfirm="selectConfirm"
      @rowClick="rowClick"
    ></popup-table>
  </div>
</template>

<script>
import * as userApi from "@/api/user";
import { page as orgPage, detail as orgDetail } from "@/api/org";
import { page as rolePage } from "@/api/role";
import PopupTable from "@/components/PopupTable";
import comeBack from "@/mixins/come-back";
import { deepClone } from "@/utils/common-utils";
import { isValidId } from "@/utils/validate";
import Cookies from 'js-cookie'

let _this = null;

export default {
  name: "UserEdit",
  mixins: [comeBack],
  components: {
    PopupTable,
  },
  data() {
    const validatePassword = (rule, value, callback) => {
      // 只有输入密码的时候才有确认密码
      if (this.formInfo.password) {
          if (this.formRules.confirmPassword[0].required === true) {
              value === "" ? callback(new Error("请再次输入密码")) : callback();
          } else if (value !== this.formInfo.password) {
              callback(new Error("两次输入密码不一致!"));
          } else {
              callback();
          }
      } else {
          callback()
      }
    };
    return {
      tableData: [],
      tempTableData: [],
      formInfo: {
        id: 0,
        nickname: "",
        username: "",
        password: "",
        confirmPassword: "",
        mobile: "",
        gender: 1,
        enabled: true,
        locked: 0,
        bizType: "",
        orgs: [],
        roles: [],
        createTime: "",
        createBy: "",
        updateTime: "",
        updateBy: "",
      },
      formRules: {
        nickname: [
          { required: true, trigger: "blur", message: "用户姓名不能为空！" },
        ],
        username: [
          { required: true, trigger: "blur", message: "用户名不能为空！" },
        ],
        mobile: [
          {
            pattern: /^1\d{10}$/,
            trigger: "blur",
            message: "手机号必须为11位数字",
          },
        ],
        password: [
          { required: true, trigger: "blur", message: "密码不能为空！" },
          {
            trigger: "blur",
            message:
              "密码格式不正确, 仅支持字母、数字、下划线、!、@、#、$、%、^、&、*、[、]、;、?、.等符号",
            pattern: /^[0-9a-z_A-Z!@#\$%\^&\*\[\];\.,\?]+$/,
          },
        ],
        confirmPassword: [{ trigger: "blur", validator: validatePassword }],
        // bizType: [
        //   { required: true, trigger: "blur", message: "类型不能为空！" },
        // ],
      },
      usernameReadOnly: false,
      mxLine: ["机构", "角色"],
      mxSelect: 0,
      labelList: {
        orgName: "机构名称",
        orgCode: "机构编码",
        defaultFlag: "是否默认",
      },
      title: "",
      placeholder: "",
      tableDataList: [],
      labelData: {},
      total: 0,
      // userBizTypeDictList: [], // 用户业务类型字典表
      flag: "",
      isSelect: true,
      editable: true,
    };
  },
  mounted() {
    _this = this;
    // this.userBizTypeDictList = await dictApi.list({
    //   parentDictCode: "user:bizType",
    // });
    this.info(this.$route.query.id);
  },
  activated() {
    this.$bus.once("userReset", (data) => {
      this.info(data);
    });
  },
  watch: {
    "formInfo.bizType": {
      // 每个属性值发生变化就会调用这个函数
      handler: (newval) => {
        if (newval) {
          // let name = _this.userBizTypeDictList.find(
          //   (v) => v.dictCode == newval
          // ).dictName;
          let flag = "";
          switch (name) {
            case "店长":
            case "门店业务员":
              flag = "stroe";
              break;
            case "服务商":
            case "服务工程师":
              flag = "facilitator";
              break;
            case "经销商":
              flag = "dealer";
              break;
            default:
              flag = "";
              break;
          }
          _this.flag = flag;
        }
      },
      immediate: false,
      deep: true,
    },
  },
  methods: {
    
    handleChangeOrg(e, arr) {
      let id = this[arr].find((v) => e == v.id)["currentOrgId"];
      orgDetail(id).then((res) => {
        this.tableData.push({
          ...res,
          index: this.tableDataList.length - 1,
          disabled: true,
          defaultFlag: true
        });
      });
    },
    async info(id) {
      this.tableData.splice(0);
      if (id) {
        this.formInfo.orgs = [];
        this.formInfo.roles = [];
        let res = await userApi.detail(id);
        for (let key in this.formInfo) {
          this.formInfo[key] = res.hasOwnProperty(key) ? res[key] : "";
        }
        this.formInfo.enabled == 1 ? this.formInfo.enabled = true : this.formInfo.enabled = false;
        if (this.formInfo?.orgs?.length) {
          for (let idx in this.formInfo.orgs) {
            this.formInfo.orgs[idx].id = this.formInfo.orgs[idx].orgId;
            this.formInfo.orgs[idx].defaultFlag = !!this.formInfo.orgs[idx].defaultFlag;
          }
        }
        if (this.formInfo?.roles?.length) {
          for (let idx in this.formInfo.roles) {
            this.formInfo.roles[idx].id = this.formInfo.roles[idx].roleId;
            this.formInfo.roles[idx].defaultFlag = !!this.formInfo.roles[idx].defaultFlag;
          }
        }
        this.usernameReadOnly = true;
        // const userInfo = Crypto.decrypt(Cookies.get('USER_INFO'));
        this.editable = false;
        const userInfo = Cookies.get('USER_INFO') ? JSON.parse(Cookies.get('USER_INFO')) : {};
        this.editable = this.formInfo.username !== 'super_admin' || (this.formInfo.username === 'super_admin' && userInfo.username === this.formInfo.username);
      } else {
        for (let key in this.formInfo) {
          this.formInfo[key] = "";
        }
        this.formInfo.orgs = [];
        this.formInfo.roles = [];
        this.formInfo.gender = 1;
        this.formInfo.enabled = true;
        this.usernameReadOnly = false;
      }
      this.clickNav(0); // data有缓存，重新tab下标
    },
    submit(type) {
      switch (type) {
        case "保存":
          this.$refs.form.validate((valid) => {
            if (valid === false) {
              return;
            }
            let param = deepClone(this.formInfo);

            param.orgs.forEach((item) => {
              item.defaultFlag ? item.defaultFlag = 1 : item.defaultFlag = 0;
              item.orgId = item.id;
            });
            param.roles.forEach((item) => {
              item.defaultFlag ? item.defaultFlag = 1 : item.defaultFlag = 0
              item.roleId = item.id;
            });
            param.enabled = !!param.enabled ? 1 : 0;

            if (!isValidId(param.id)) {
              userApi.add(param).then((res) => {
                this.$message({
                  type: "success",
                  message: "添加成功",
                  duration: 1000,
                  onClose: () => {
                    this.backToPage("/user-mng/user/list", { refresh: true });
                  },
                });
              });
            } else {
              if (!this.editable) {
                this.$message.error('当前用户不可编辑')
                return;
              }
              userApi.edit(param).then((res) => {
                this.$message({
                  type: "success",
                  message: "编辑成功",
                  duration: 1000,
                  onClose: () => {
                    this.backToPage("/user-mng/user/list", { refresh: true });
                  },
                });
              });
            }
          });
          break;

        case "返回":
          this.backToPage("/user-mng/user/list");
          break;
      }
    },
    clickNav(index) {
      this.mxSelect = index;
      this.tableData = this.formInfo[index === 0 ? "orgs" : "roles"];
      this.labelList =
        index === 0
          ? { orgName: "机构名称", orgCode: "机构编码", defaultFlag: "是否默认" }
          : (this.labelList =
              index === 1
                ? {
                    roleName: "角色名称",
                    roleCode: "角色编码",
                    defaultFlag: "是否默认",
                  }
                : {
                    salesmanName: "业务员名称",
                    gender: "性别",
                    mobile: "手机号",
                  });
    },
    openDialog() {
      this.mxSelect > 1 ? this.mxSelect = 0 : null;
      this.getList().then(() => {
        this.$refs.popupTable.show();
      });
    },
    getList(currentPage, searchVal) {
      return new Promise(async (resolve, reject) => {
        let obj = {
          pageNumber: currentPage || 1,
        };
        let res = null;
        this.isSelect = true;
        switch (this.mxSelect) {
          case 0:
            this.title = "选择机构";
            this.placeholder = "请输入机构名称";
            this.labelData = {
              orgName: "机构名称",
              orgCode: "机构编码",
              defaultFlag: "是否默认",
            };
            obj.orgName = searchVal || "";
            res = await orgPage(obj);
            break;
          case 1:
            this.title = "选择角色";
            this.placeholder = "请输入角色名称";
            this.labelData = {
              roleName: "角色名称",
              roleCode: "角色编码",
              defaultFlag: "是否默认",
            };
            obj.roleName = searchVal || "";
            res = await rolePage(obj);
            break;
        }
        this.tableDataList = res.content || res;
        this.total = Number(res.total || res.length);
        resolve();
      }).catch(() => {
        reject();
      });
    },
    currentChange(val) {
      this.getList(val.currentPage, val.searchVal);
    },
    handleConfirm(val) {
      this.getList(1, val);
    },
    selectConfirm(data) {
      if (data && data.length > 0) {
        const typeName =
          this.mxSelect === 0
            ? "orgName"
            : this.mxSelect === 1
            ? "roleName"
            : "username";
        for (let item of data) {
          for (let option of this.tableData) {
            if (option.id === item.id)
              return this.$message.error(`${item[typeName]}已添加！`);
          }
        }
        data.forEach((v,vi) => {
          if(this.tableData.length == 0 && vi == 0){
            v.defaultFlag = true
          }else{
            v.defaultFlag = false
          }
        });
        this.tableData = this.tableData.concat(data);

        if (this.mxSelect === 2)
          data.forEach((item,index) => {
            this.tempTableData.push({
              ...item,
              salesmanName: item.username,
              salesmanId: item.id,
            });
            this.tempTableData = this.arrReduce(this.tempTableData);
          });
        else if (this.mxSelect > 2) {
          let id = data[0]["currentOrgId"];
          orgDetail(id).then((res) => {
            this.tableData.push({
              ...res,
              index: this.tableDataList.length - 1,
              disabled: true,
              defaultFlag: true
            });
          });
        }
        let tempRes = [];
        this.tempTableData.forEach((v) => {
          tempRes.push({
            salesmanId: v.salesmanId,
          });
        });
        this.formInfo[
          this.mxSelect === 0 ? "orgs" : this.mxSelect === 1 ? "roles" : "extra"
        ] =
          this.mxSelect === 2
            ? JSON.stringify({ userSalesmanDTOs: tempRes })
            : deepClone(this.tableData);
      }
      this.$refs.popupTable.close();
    },
    arrReduce(arr) {
      var obj = {};
      arr = arr.reduce(function (item, next) {
        obj[next.salesmanId]
          ? ""
          : (obj[next.salesmanId] = true && item.push(next));
        return item;
      }, []);
      return arr;
    },
    delInfo(index) {
      this.$confirm("此操作将删除该记录, 是否继续？", "提示", {
        showClose: false,
        type: "warning",
      })
        .then(() => {
          this.$message({
            type: "success",
            message: "操作成功",
            duration: 1000,
            onClose: () => {
              if (this.mxSelect === 2) this.tempTableData.splice(index, 1);
              else this.tableData.splice(index, 1);
              if (this.mxSelect === 2) {
                let arr = [];
                this.tableData.forEach((v) => arr.push({ salesmanId: v.id }));
                this.formInfo["extra"] = JSON.stringify({
                  userSalesmanDTOs: arr,
                });
              } else
                this.formInfo[this.mxSelect === 0 ? "orgs" : "roles"] =
                  deepClone(this.tableData);
            },
          });
        })
        .catch(() => {});
    },
    computedGender(str) {
      let s = "";
      switch (str) {
        case 0:
          s = "未知";
          break;
        case 1:
          s = "男";
          break;
        case 2:
          s = "女";
          break;
      }
      return s;
    },
    openPopup(type) {
      this.mxSelect = type;
      this.getList().then(() => {
        this.$refs.popupTable.show();
      });
    },
    rowClick(e) {
      switch (this.mxSelect) {
        case 3:
          this.formInfo.stroeId = e.id;
          this.formInfo.storeName = e.storeName;
          break;
        case 4:
          this.formInfo.siteId = e.id;
          this.formInfo.siteName = e.siteName;
          break;
        case 5:
          this.formInfo.distributorId = e.id;
          this.formInfo.distributorName = e.distributorName;
          break;
      }
      orgDetail(e.currentOrgId).then((res) => {
        if (res) {
          this.tableData = [];
          // this.tableData.forEach((e, ei) => {
          //   if (e.disabled) this.tableData.splice(ei, 1);
          // });
          this.tableData.unshift({
            ...res,
            index: this.tableDataList.length - 1,
            disabled: true,
            defaultFlag: true
          });
          // const obj = {};
          // this.tableData = this.tableData.reduce((total, next) => {
          //   obj[next.id] ? "" : (obj[next.id] = true && total.push(next));
          //   return total;
          // }, []);
          this.formInfo.orgs = this.tableData;
        }
      });
      this.$refs.popupTable.close();
    },
    selectChange() {
      this.formInfo.stroeId = "";
      this.formInfo.storeName = "";
      this.formInfo.siteId = "";
      this.formInfo.siteName = "";
      this.formInfo.distributorId = "";
      this.formInfo.distributorName = "";
      this.tableData.forEach((e, ei) => {
        if (e.disabled) this.tableData.splice(ei, 1);
      });
    },
    changeSwitch(row) {
      this.tableData.forEach(v => {
        if(v.id != row.id) {
          v.defaultFlag = false;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/styles/mx-nav.scss";
</style>
