<template>
    <div class="tree-page app-content">
        <el-tree
            :style="{ height: treeHeight }"
            id="el-tree"
            ref="tree"
            class="nav"
            node-key="id"
            lazy
            highlight-current
            :default-expanded-keys="defaultExpandedKeys"
            :indent="8"
            :props="{ label: 'name', isLeaf: 'isDirectory' }"
            :load="loadNode"
            @node-click="nodeClick"
        >
            <span slot-scope="{ node, data }">
                <i :class="data.icon" style="" />
                <!-- <i style="">
							<img src="../../../../assets/wjj.png" >
						</i> -->
                <span style="padding-left: 4px">{{ data.name }}</span>
            </span>
        </el-tree>
        <list-area
            ref="listArea"
            class="table"
            :input="inputObj"
            :table="tableObj"
            @input="handleInput"
            @table="handleTable"
        >
<!--            <template #name="nameSlotProps">-->
<!--              <span @click="handleClickName(nameSlotProps.row)" :style="{textDecoration:( nameSlotProps.row.directoryFlag === 1 ? 'underline' : 'none' ),color: (nameSlotProps.row.directoryFlag === 1 ? 'blue' : '#606266'), cursor: (nameSlotProps.row.directoryFlag === 1 ? 'pointer' : 'default')}">{{ nameSlotProps.row.name }}</span>-->
<!--            </template>-->
            <template #inputArea="inputAreaSlot">
              <el-button type="primary" icon="el-icon-download" @click="downloadAll">批量下载</el-button>
            </template>
            <template #enabled="enabledSlotProps">
                <span
                    :style="{
                        color: enabledSlotProps.row.enabled
                            ? '#13ce66'
                            : '#ff4949',
                    }"
                >
                    {{ enabledSlotProps.row.enabled ? "启用" : "停用" }}
                </span>
            </template>
            <template #directoryFlag="directoryFlagSlotProps">
                <span>
                    {{
                        directoryFlagSlotProps.row.directoryFlag == 1
                            ? "文件夹"
                            : directoryFlagSlotProps.row.suffix
                    }}
                </span>
            </template>
            <template #device_print="printSlot">
                <span
                    :style="{
                        color: printSlot.row.device_print
                            ? '#13ce66'
                            : '#ff4949',
                    }"
                >
                    {{ printSlot.row.device_print ? "是" : "否" }}
                </span>
            </template>
            <template #btnArea="btnAreaSlot">
                <btn-area
                    :isTxt="true"
                    :btn="[
                        btnAreaSlot.row.directoryFlag !== 1 &&
                        btnAreaSlot.row.download === 1
                            ? '下载'
                            : '',
                        // btnAreaSlot.row.directoryFlag != 1 && btnAreaSlot.row.systemFlag == 0 && ['ppt', 'pptx', 'xls', 'xlsx', 'doc', 'docx'].includes(btnAreaSlot.row.suffix) ? '编辑' : '',
                        btnAreaSlot.row.directoryFlag !== 1 && previewFileType.includes(btnAreaSlot.row.suffix) ? '预览' : '',
                        // btnAreaSlot.row.systemFlag == 0 ? '重命名' : '',
                    ]"
                    @clickBtn="openDialogs($event, btnAreaSlot.row)"
                ></btn-area>
            </template>
            <!-- <template #inputArea="inputArea">
        <el-button
          style="margin-left: 10px"
          type="primary"
          icon="el-icon-plus"
          @click="visibleDialog = true"
          v-if="$store.getters.roles.includes('document:change:add-edit')"
          >新增</el-button
        >
        <el-button
          style="margin-left: 10px"
          type="primary"
          icon="el-icon-delete"
          @click="delStorageItem"
          >删除</el-button
        >
      </template> -->
        </list-area>

        <el-image-viewer
            v-show="showViewer"
            :z-index="3000"
            :on-close="closeViewr"
            :url-list="[previewUrl]"
        />

        <el-dialog
            width="640px"
            :visible.sync="visibleDialog"
            @closed="closeDialog"
        >
            <title-area slot="title" title="新增文档"></title-area>
            <div class="path">
                <span class="title">当前路径:</span>
                <span>{{
                    currentDirectory ? currentDirectory : "文档管理"
                }}</span>
            </div>
            <el-form
                ref="form"
                class="inline-form"
                label-position="top"
                :model="formInfo"
                :rules="formRules"
            >
                <el-form-item>
                    <el-form-item label="名称" prop="name">
                        <el-input
                            type="text"
                            placeholder="请输入名称"
                            v-model="formInfo.name"
                        ></el-input>
                    </el-form-item>
                    <el-form-item label="类型" prop="type">
                        <el-select
                            v-model="formInfo.type"
                            placeholder="请选择"
                            style="width: 100%"
                        >
                            <el-option
                                v-for="item in options"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            ></el-option>
                        </el-select>
                    </el-form-item>
                </el-form-item>
                <el-form-item v-if="formInfo.type == 2">
                    <el-form-item label="后缀">
                        <el-input
                            type="text"
                            placeholder="请上传文档"
                            disabled
                            v-model="formInfo.suffix"
                        ></el-input>
                    </el-form-item>
                    <el-form-item label="url">
                        <el-input
                            type="text"
                            disabled
                            placeholder="请上传文档"
                            v-model="formInfo.url"
                        ></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item
                    label="上传文档"
                    prop="url"
                    v-if="formInfo.type == 2"
                >
                    <upload-file
                        ref="file"
                        :file="fileList"
                        :type="listType"
                        @before="beforeUpload"
                        @success="fileSuccess"
                        @remove="fileRemove"
                    ></upload-file>
                </el-form-item>
            </el-form>
            <div slot="footer">
                <el-button @click="visibleDialog = false">取消</el-button>
                <el-button type="primary" @click="submit">保存</el-button>
            </div>
        </el-dialog>

        <el-dialog
            width="640px"
            :visible.sync="visibleDialogRename"
            @closed="closeDialogRename"
        >
            <title-area slot="title" title="重命名"></title-area>
            <el-form
                ref="form"
                class="inline-form"
                label-position="top"
                :model="formInfoRename"
                :rules="formRulesRename"
            >
                <el-form-item>
                    <el-form-item label="名称" prop="name">
                        <el-input
                            type="text"
                            placeholder="请输入名称"
                            v-model="formInfoRename.name"
                        ></el-input>
                    </el-form-item>
                </el-form-item>
            </el-form>
            <div slot="footer">
                <el-button @click="visibleDialogRename = false">取消</el-button>
                <el-button type="primary" @click="submitRename">保存</el-button>
            </div>
        </el-dialog>

        <div class="mask" v-if="isPercentage">
            <div class="progress">
                <span>图纸批量下载中 </span>
                <el-progress style="width: 100%;" :percentage="percentage" :color="'#409eff'" :format="format"></el-progress>
            </div>
        </div>
    </div>
</template>

<script>
import ElImageViewer from "element-ui/packages/image/src/image-viewer";
import * as storageApi from "@/api/storage";
import ListArea from "@/components/ListArea";
import UploadFile from "@/components/UploadFile";
import { deepClone } from "@/utils/common-utils";
import taskToQueue from '@/mixins/taskToQueue';
import fileDownload from '@/mixins/fileDownload';

export default {
    name: "FileAdminList",
    components: {
        ListArea,
        ElImageViewer,
        UploadFile,
    },
    mixins: [fileDownload, taskToQueue],
    data() {
        return {
            showViewer: false,
            previewUrl: "",
            fileUrl: "",
            file: {},
            inputObj: {
                input: ["文档名", "目录"],
                isSearch: true,
                isAdd: false,
                inputShow: false,
            },
            tableObj: {
                total: 0,
                tableData: [],
                btn: [""],
                // btn: [],
                opWidth: 180,
                isSelect: true,
                isTime: false,
                isPagination: true,
                column: [
                    {
                        label: "文档名",
                        field: "name",
                        notSort: true,
                    },
                    {
                        label: "文档类型",
                        field: "directoryFlag",
                        notSort: true,
                    },
                    {
                        label: "版本",
                        field: "objVersion",
                        notSort: true,
                    },
                    {
                        label: "图纸状态",
                        field: "objStatus",
                        notSort: true,
                    },
                    {
                        label: "创建时间",
                        field: "createTime",
                        notSort: true,
                    },
                    {
                        label: "更新时间",
                        field: "updateTime",
                        notSort: true,
                    },
                ],
            },
            pageReqData: {
                pageNumber: 1,
                pageSize: 20,
                name: "",
                directoryName: "",
                directoryId: 0,
                isLast: false
            },
            name: "",
            isTree: true,
            level: 0,
            visibleDialog: false,
            formInfo: {
                name: "",
                type: 1,
                url: "",
                suffix: "",
                previewSuffix: "",
            },
            formRules: {
                name: [
                    {
                        required: true,
                        trigger: "blur",
                        message: "名称不能为空！",
                    },
                ],
                type: [
                    {
                        required: true,
                        trigger: "blur",
                        message: "类型不能为空！",
                    },
                ],
                url: [
                    {
                        required: true,
                        trigger: "blur",
                        message: "文档不能为空！",
                    },
                ],
            },
            fileList: [],
            listType: "text",
            options: [
                {
                    label: "文档夹",
                    value: 1,
                },
                {
                    label: "文档",
                    value: 2,
                },
            ],
            currentDirectory: "",
            item: {},
            visibleDialogRename: false,
            formInfoRename: {
                name: "",
            },
            formRulesRename: {
                name: [
                    {
                        required: true,
                        trigger: "blur",
                        message: "名称不能为空！",
                    },
                ],
            },
            treeHeight: null,
            multipleSelection: [], // 批量下载的数据源
            percentage: 20,
            isPercentage: false,
            multipleSelectIndex: 0,
            previewFileType: ["gif", "png", "jpg", "jpeg","xls","xlsx","docx","doc","pdf", "ppt","pptx","dwg","prt"],
            lastScrollY: null, // 记录上一次的滚动距离
            defaultExpandedKeys: [],
            nodeIndex: 0,
        };
    },
    mounted() {
        /**
         * @description 计算 tree 的高度
         * @author wz 2023.07.18
         */
        const offsetHeight =
            document.getElementsByClassName("fixed-header")[0].offsetHeight; // 获取顶部 header 高度
        const pageMargin =
            window
                .getComputedStyle(
                    document.getElementsByClassName("tree-page")[0],
                    null
                )
                .margin.split(" ")[0]
                .split("p")[0] * 2; // 获取当前页的 margin

        this.treeHeight = `calc(100vh - ${offsetHeight}px - ${pageMargin}px)!important`;
        this.level.filte;
        document.getElementById('el-tree').addEventListener('scroll',(e) => {
          const currScrollY = e.target.scrollTop;
          if(currScrollY > this.lastScrollY) {
            if(e.target.scrollHeight - e.target.scrollTop < 863) {
              ++this.pageReqData.pageNumber;
              const currentNode = this.$refs['tree'].getCurrentNode();
              if(this.pageReqData.isLast) return false;
              storageApi
                  .directoryList({
                    parentId: currentNode.id,
                    pageNumber: this.pageReqData.pageNumber,
                    pageSize: 200,
                  })
                  .then((res) => {
                    let data = res.map((item) => {
                      return {
                        id: item.id,
                        name: item.name,
                        icon: "el-icon-folder-opened",
                      };
                    });

                    data.forEach(el => {
                      // 根据当前节点循环添加子节点
                      this.$refs['tree'].append(el, currentNode);
                    })
                    if(res.length < 200) this.pageReqData.isLast = true;
                  });
            }
          }

          this.lastScrollY = e.target.scrollTop;
        })
    },
    activated() {},
    methods: {
        closeViewr() {
            this.showViewer = false;
        },
        loadNode(node, resolve) {
            this.isTree = true;
            this.level = node.level;
            if (node.level === 0) {
                let data = [];
                data.unshift({
                    id: null,
                    name: "图文档管理",
                    icon: "el-icon-folder-opened",
                });
                resolve(data);
            }
            if (node.level === 1) {
                storageApi
                    .directoryList({
                        parentId: node.data.id ? node.data.id : 0,
                        pageNumber: this.pageReqData.pageNumber,
                        pageSize: 200,
                    })
                    .then((res) => {
                        let data = res.map((item) => {
                            return {
                                id: item.id,
                                name: item.name,
                                icon: "el-icon-folder-opened",
                            };
                        });
                        resolve(data);
                    });
            }
            if (node.level > 1) {
                this.pageReqData.directoryId = node.data.id ? node.data.id : 0;
                storageApi
                    .directoryList({
                        parentId: this.pageReqData.directoryId,
                        pageNumber: this.pageReqData.pageNumber,
                        pageSize: 200,
                    })
                    .then((res) => {
                        let data = res.map((item) => {
                            return {
                                id: item.id,
                                name: item.name,
                                icon: "el-icon-folder-opened",
                            };
                        });
                        resolve(data);
                    })
                    .then(() => {
                        this.page("search");
                    });
            }
        },
        nodeClick(data) {
            this.currentDirectory = data.name;
            this.currentId = data.id;
            if (this.level > 0) {
                this.pageReqData.directoryId = data.id ? data.id : 0;
                storageApi
                    .directoryList({
                        parentId: this.pageReqData.directoryId,
                        pageNumber: this.pageReqData.pageNumber,
                        pageSize: 200,
                    })
                    .then((res) => {
                        res.map((item) => {
                            return {
                                id: item.lastModified,
                                name: item.name,
                                isLeaf: item.isDirectory,
                                icon: "el-icon-folder-opened",
                            };
                        });
                    })
                    .then(() => {
                        this.page("search");
                    });
            }
        },
        handleInput(data) {
            if (data === "add") {
                this.visibleDialog = true;
            } else {
                this.pageReqData.name = data.input[0].value;
                this.pageReqData.directoryName = data.input[1].value;

                this.nodeClick({
                    id: this.currentId || 0,
                    name: this.currentDirectory || "",
                });
            }
        },
        handleTable(obj) {
            const { type, data } = obj;
            console.log(type, data);
            switch (type) {
                case "pagination":
                    this.pageReqData.pageNumber = data;
                    this.page();
                    break;

                case "btn":
                    this.openDialog(data);
                    break;

                case "select":
                    data.forEach(el => {
                      el.storageObjectId = el.id
                    })
                    this.multipleSelection = data;
                    break;
            }
        },
        page(type) {
            if (type == "search") {
                this.pageReqData.pageNumber = 1;
            }
            const reqParam = deepClone(this.pageReqData);
            if (reqParam.name || reqParam.directoryName) {
                delete reqParam.directoryId;
            }
            reqParam.equalSearchFlag = 1;
            storageApi.storageCombinationPage(reqParam).then((res) => {
                this.tableObj.tableData = res.content;
                this.tableObj.total = res.total;
            });
        },
        openDialogs(e, obj) {
            console.log(e, obj);
            switch (e) {
                case "下载":
                    // 废弃 checkDownload 接口
                    if (obj.downloaded === 1) {
                        this.$confirm("当前图纸已经下载过，确定要重新下载吗？")
                            .then((_) => {
                                storageApi
                                    .download(obj.id)
                                    .then((downloadRes) => {
                                        this.downloadCallBack(downloadRes);
                                    });
                            })
                            .catch((_) => {});
                    } else {
                        let targetInd = this.tableObj.tableData.findIndex(el => el.id === obj.id);
                        storageApi.download(obj.id).then((downloadRes) => {
                            this.tableObj.tableData[targetInd].downloaded = 1;
                            this.downloadCallBack(downloadRes);
                        });
                    }
                    break;
                case "编辑":
                    obj.modeType = "edit";
                    this.$router.push({
                        path: "/file/fileAdmin/edit",
                        query: {
                            item: obj,
                        },
                    });
                    break;
                case "预览":
                    storageApi.preview(obj.id).then((res) => {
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
                        } 
                        else if (res.previewSuffix == 'dxf') {
                            res.modeType = "view";
                            this.$router.push({
                                path: "/file/fileAdmin/dxfReview",
                                query: {
                                    item: res,
                                },
                            });
                        } else if (res.previewSuffix == 'prt') {
                          return this.$message.error('格式有误');
                        }
                        else if (res.previewSuffix == 'gltf') {
                          res.modeType = "view";
                          this.$router.push({
                            path: "/file/fileAdmin/gltfReview",
                            query: {
                              item: res,
                            },
                          });
                        } else {
                            res.modeType = "view";
                            this.$router.push({
                                path: "/file/fileAdmin/edit",
                                query: {
                                    item: res,
                                },
                            });
                        }
                    });
                    break;
                case "重命名":
                    this.item = obj;
                    this.formInfoRename.name = obj.name;
                    this.visibleDialogRename = true;
                    break;
            }
        },
        delStorageItem() {
            let data = this.$refs["listArea"].$refs["table"].selection;
            const temp = data.filter((el) => el.systemFlag == 1);
            if (temp.length > 0)
                return this.$message.error("系统内建目录不允许删除");
            if (data.length == 0)
                return this.$message.error("请选择要删除的对象");
            let param = [];

            data.forEach((el) => {
                param.push({
                    directoryFlag: el.directoryFlag,
                    id: el.id,
                });
            });
            storageApi.deleteBatch({ data: param }).then((res) => {
                param.forEach((el) => {
                    if (el.directoryFlag == 1) this.$refs["tree"].remove(el);
                });
                this.$message.success("删除成功");
                this.visibleDialog = false;
                this.nodeClick({
                    id: this.currentId,
                    name: this.currentDirectory,
                });
            });
        },
        handleClose() {
            this.drawer = false;
        },
        closeDialog() {
            this.visibleDialog = false;
        },
        submit() {
            this.$refs.form.validate((valid) => {
                if (valid === false) return;
                if (this.formInfo.type == 1) {
                    // 新增文档夹
                    storageApi
                        .directoryAdd({
                            parentId: this.currentId ? this.currentId : 0, // 上级id
                            name: this.formInfo.name,
                            enabled: 1,
                        })
                        .then((res) => {
                            this.$message.success("新增成功");
                            this.visibleDialog = false;
                            this.nodeClick({
                                id: this.currentId,
                                name: this.currentDirectory,
                            });
                        });
                } else if (this.formInfo.type == 2) {
                    if (this.currentId == null || this.currentId == 0) {
                        this.$message.error(
                            "新增失败，文件必须加在某个目录之下"
                        );
                        return false;
                    }
                    if (!this.formInfo.name.includes("."))
                        this.formInfo.name =
                            this.formInfo.name + this.formInfo.suffix;
                    // 新增文档
                    storageApi
                        .objectAdd({
                            directoryId: this.currentId, // 目录id
                            enabled: 1,
                            name: this.formInfo.name,
                            suffix: this.formInfo.suffix,
                            size: this.formInfo.size,
                            url: this.formInfo.url,
                        })
                        .then((res) => {
                            this.$message.success("新增成功");
                            this.visibleDialog = false;
                            this.nodeClick({
                                id: this.currentId,
                                name: this.currentDirectory,
                            });
                        });
                }
            });
        },
        fileSuccess(file) {
            this.formInfo.url = file.data.url;
            this.formInfo.name = file.data.name;
            this.formInfo.size = file.data.size;
            this.formInfo.suffix = file.data.name.split(".")[1];
        },
        fileRemove(file) {
            if (this.formInfo.url) {
                this.formInfo.suffix = "";
                this.formInfo.url = "";
            }
        },
        beforeUpload(file) {},
        closeDialogRename() {
            this.visibleDialogRename = false;
        },
        submitRename() {
            this.$refs.form.validate((valid) => {
                if (valid === false) return;
                storageApi
                    .rename({
                        directoryFlag: this.item.directoryFlag, // 目录id
                        id: this.item.id,
                        name: this.formInfoRename.name,
                    })
                    .then((res) => {
                        this.$message.success("重命名成功");
                        this.visibleDialogRename = false;
                        this.nodeClick({
                            id: this.currentId,
                            name: this.currentDirectory,
                        });
                    });
            });
        },
        format(val) {
            return `图纸${this.multipleSelection[this.multipleSelectIndex].name}下载中`
        },
        // 批量下载
      async downloadAll() {
        if(!this.multipleSelection.length) return this.$message.error('至少选择一条数据!');
        this.recursion();

        this.isPercentage = true;
        // 循环创建下载任务
        for(let i = 0; i < this.multipleSelection.length; i++) {
          let el = this.multipleSelection[i];
          // 添加到任务队列
          this.addTaskToQueue({ id: el.id});
        }
        // 执行队列
        this.executeTaskQueue();
      },
      // 循环更新表格数据源的 downloaded
      recursion() {
          this.tableObj.tableData.forEach(el => {
              let res = this.multipleSelection.filter(v => v.id === el.id);
              if(res.length) {
                  el.downloaded = 1;
                  this.$forceUpdate();
              }
          });
      },
      async handleClickName(row) {
          if (row.directoryFlag != 1) return false;
          this.pageReqData.directoryId = row.id;
          this.defaultExpandedKeys.push(row.id);
          await this.page("search");
          this.nodeIndex = 0;
          this.getNodeIndexByNodeId(row.id, this.$refs['tree'].root.childNodes)
        console.log(this.nodeIndex,'nodeIndex');
      },
      /**
       * @description 根据节点id获取节点下标
       * @param {string} id
       * @param {Array} arr
       */
      getNodeIndexByNodeId(id, arr){
        for (let i = 0; i < arr.length;i++) {
          let el = arr[i];
          if(el.data.id === id) {
            this.nodeIndex = el.data.$treeNodeId;
            break
          } else {
            if (i + 1 === arr.length && el.childNodes.length) {
              this.getNodeIndexByNodeId(id, el.childNodes)
            }
          }
        }
      },
      /**
       * @description 根据下标计算滚动高度
       * @param {number} index
       */
      scrollHeightByIndex(index) {

      },
    },
};
</script>

<style lang="scss" scoped>
@import "@/styles/tree.scss";

.margin-right-10 {
    margin-right: 10;
}

.drawer-btn {
    padding: 20px;
    margin-left: 20px;
    display: flex;
    // justify-content: flex-end;

    button {
        padding: 15px 30px;
    }
}

.header {
    display: flex;
    margin-bottom: 20px;
    background: #f7f7f7;
    height: 30px;
    line-height: 30px;
    margin-left: 2px;
}

.printHideCss {
    visibility: hidden !important;
}

.excelContent {
    width: 100%;
}

// /deep/.el-drawer__wrapper {
// 	z-index: 999 !important;
// }
.path {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    .title {
        margin-right: 10px;
    }
}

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
</style>
