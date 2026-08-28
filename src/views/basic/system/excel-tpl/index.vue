<template>
	<div>
		<list-area :input="inputObj" :table="tableObj" @input="handleInput" @table="handleTable">
			<template #enabled="enabledSlotProps">
				<span :style="{ color: enabledSlotProps.row.enabled ? '#13ce66' : '#ff4949' }">
					{{ enabledSlotProps.row.enabled ? '启用' : '停用' }}
				</span>
			</template>
			<template #url="urlSlotProps">
				<el-link type="primary" @click="openLink(urlSlotProps.row.url, urlSlotProps.row.docName)">
					{{ urlSlotProps.row.url }}
				</el-link>
			</template>
		</list-area>

		<el-dialog width="640px" :visible.sync="visibleDialog" @closed="closeDialog">
            <title-area slot="title" :title="title"></title-area>
			<el-form ref="form" class="inline-form" label-position="top" :model="formInfo" :rules="formRules">
                <el-form-item>
                    <el-form-item label="名称" prop="docName">
                        <el-input type="text" placeholder="请输入名称" v-model="formInfo.docName"></el-input>
                    </el-form-item>
                    <el-form-item label="模板编码">
                        <el-input type="text" placeholder="请输入模板编码" v-model="formInfo.docCode"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item>
                    <el-form-item label="类型">
                        <el-select v-model="formInfo.docType" placeholder="请选择" style="width: 100%;">
                            <el-option v-for="item in docTypeList" :key="item.dictCode" :label="item.dictName" :value="item.dictCode"></el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label="是否启用">
                        <el-switch v-model="formInfo.enabled"></el-switch>
                    </el-form-item>
                </el-form-item>
                <el-form-item label="上传文件" prop="url">
					<upload-file :file="fileList" :type="listType" @before="beforeUpload" @success="fileSuccess" @remove="fileRemove"></upload-file>
                </el-form-item>
                <el-form-item v-show="formInfo.id && formInfo.id != '0'">
                    <el-form-item label="创建人">
                        <el-input type="text" placeholder="系统自动生成" :value="notFormInfo.created_by" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="创建时间">
                        <el-input type="text" placeholder="系统自动生成" :value="notFormInfo.create_date" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                </el-form-item>
                <el-form-item v-show="formInfo.id && formInfo.id != '0'">
                    <el-form-item label="更新人">
                        <el-input type="text" placeholder="系统自动生成" :value="notFormInfo.modified_by" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                    <el-form-item label="更新时间">
                        <el-input type="text" placeholder="系统自动生成" :value="notFormInfo.modify_date" :readonly="true" class="input_not-modify"></el-input>
                    </el-form-item>
                </el-form-item>
			</el-form>
            <div slot="footer">
                <el-button @click="visibleDialog = false">取消</el-button>
                <el-button type="primary" @click="submit">保存</el-button>
            </div>
		</el-dialog>

		<el-image-viewer v-show="showViewer" :z-index="3000" :on-close="closeViewr" :url-list="[previewUrl]" />
	</div>
</template>

<script>
import ElImageViewer from 'element-ui/packages/image/src/image-viewer';
import * as excelTplApi from '@/api/excel-tpl';
import * as dictApi from '@/api/dict';
import { openLink } from '@/utils/open-link';
import { isImage } from '@/utils/validate';
import ListArea from '@/components/ListArea';
import UploadFile from '@/components/UploadFile';
export default {
    name: 'ExcelTpl',
	components: {
		ElImageViewer,
		ListArea,
		UploadFile
	},
	data() {
		return {
			inputObj: {
				input: ['模板名称'],
			},
			tableObj: {
				total: 0,
				tableData: [],
				column: [
					{
						label: '模板名称',
						field: 'docName',
						notSort: true,
					},
                    {
						label: '模板编码',
						field: 'docCode',
					},
					{
						label: '类型',
						field: 'docTypeName',
						notSort: true,
					},
					{
						label: '是否启用',
						field: 'enabled',
						notSort: true,
					},
					{
						label: '文件URL',
						field: 'url',
						notSort: true,
					},
                    {
						label: '创建时间',
						field: 'createTime',
						notSort: true,
					},
				],
			},
			searchVal: '',
			currentPage: 1,
			title: '',
			visibleDialog: false,
			formInfo: {
				docName: '',
                docCode: '',
                docType: '',
				enabled: true,
				url: ''
			},
            notFormInfo: {
				create_date: '', 
				created_by: '', 
				modify_date: '', 
				modified_by: '',
			},
			formRules: {
				docName: [{ required: true, trigger: 'blur', message: '名称不能为空！' }],
                docCode: [{ required: true, trigger: 'blur', message: '模板编码不能为空！' }],
                docType: [{ required: true, trigger: 'blur', message: '模板类型不能为空！' }],
				url: [{ required: true, trigger: 'change', message: '请上传文件！' }]
			},
			docTypeList: [],
			fileList: [],
			listType: 'text',
			showViewer: false,
			previewUrl: '',
		};
	},
	mounted() {
		this.initPage();
	},
	methods: {
		handleInput(data) {
			if (data === 'add') {
				this.openDialog(2);
			} else {
				this.searchVal = data.input[0].value;
				this.getPage(true);
			}
		},
		handleTable(obj) {
			const { type, data } = obj;
			switch (type) {
				case 'pagination':
					this.currentPage = data;
					this.getPage();
					break;
					
				case 'filter':
					this.getPage(true)
					break;
					
				case 'btn':
					this.openDialog(data);
					break;
			}
		},
		getPage(isSearch) {
            if (isSearch) this.currentPage = 1;
			const obj = {
				docName: this.searchVal,
				pagenumber: this.currentPage
			};
			excelTplApi.page(obj).then(res => {
				this.tableObj.tableData = res.content;
				this.tableObj.total = res.total;
			});
		},
		getDictType() {
            return dictApi.list({ parentDictCode: 'excel:template'});
		},
		async initPage() {
            let res = await this.getDictType();
            this.docTypeList = res;
            this.getPage();
		},
		submit() {
			this.$refs.form.validate(valid => {
				if (valid === false) return;
				this.formInfo.enabled = !!this.formInfo.enabled ? 1 : 0;
				switch (this.title) {
					case '新增模板信息':
						excelTplApi.add(this.formInfo).then(() => {
							this.$message({
								type: 'success',
								message: '操作成功',
								duration: 1000,
								onClose: () => {
							        this.getPage();
							        this.visibleDialog = false;
							    }
							});
						});
						break;

					case '编辑模板信息':
						excelTplApi.edit(this.formInfo).then(() => {
							this.$message({
								type: 'success',
								message: '操作成功',
								duration: 1000,
								onClose: () => {
							        this.getPage();
							        this.visibleDialog = false;
							    }
							});
						});
						break;
				}
                this.formInfo.enabled = !!this.formInfo.enabled;
			});
		},
		closeDialog() {
			// 关闭弹框清空数据
			for (let key in this.formInfo) {
				this.formInfo[key] = '';
			}
			this.$refs.form.clearValidate();
			if (this.formInfo.url) this.$refs.file.$refs.upload.clearFiles();
		},
		openDialog(obj) {
			const type = typeof obj === 'number' ? obj : obj.type
			switch (type) {
				case 2:
					if (typeof this.formInfo.id === 'number') delete this.formInfo.id;
					this.title = '新增模板信息';
					this.formInfo.enabled = true;
					this.fileList = [];
					this.visibleDialog = true;
					break;

				case 0:
					this.title = '编辑模板信息';
					this.formInfo.id = obj.data.id;
					this.fileList = [{name: obj.data.docName, url: obj.data.url}];
					this.formInfo.docName = obj.data.docName;
					this.formInfo.enabled = !!obj.data.enabled;
                    this.formInfo.docType = obj.data.docType;
                    this.formInfo.docCode = obj.data.docCode;
					this.formInfo.url = obj.data.url;
					this.listType = isImage(obj.data.url) ? 'picture' : 'text';
                    this.notFormInfo.create_date = obj.data.create_date;
                    this.notFormInfo.created_by = obj.data.created_by;
                    this.notFormInfo.modify_date = obj.data.modify_date;
                    this.notFormInfo.modified_by = obj.data.modified_by;
					this.visibleDialog = true;
					break;

				case 1:
					this.$confirm('此操作将删除该记录, 是否继续？', '提示', {
						showClose: false,
						type: 'warning'
					}).then(() => {
						delExcelTpl(obj.data.id).then(() => {
							this.$message({
								type: 'success',
								message: '删除成功',
								duration: 1000,
								onClose: () => {
									if (this.tableObj.tableData.length === 1) this.currentPage = 1;
									this.getPage();
								}
							})
						})
					}).catch(() => {});
					break;
			}
		},
		fileSuccess(file) {
			this.formInfo.url = file.data.url;
			if (!this.formInfo.docName) this.formInfo.docName = file.data.name;
		},
		fileRemove(file) {
			if (this.formInfo.url) this.formInfo.url = '';
		},
		beforeUpload(file) {
			this.listType = file.type.includes('image') ? 'picture' : 'text';
		},
		closeViewr() {
			this.showViewer = false;
		},
		openLink(url, docName) {
			if (isImage(url)) {
				this.previewUrl = url
				this.showViewer = true
			} else {
				openLink(url, docName);
			}
		},
	}
};
</script>
