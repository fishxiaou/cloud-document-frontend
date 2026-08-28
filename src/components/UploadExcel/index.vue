<template>
    <div class="inline-block">
        <el-button type="primary" icon="el-icon-upload" @click="uploadDialog = true">导入Excel</el-button>

        <el-dialog width="460px" :visible.sync="uploadDialog">
            <title-area slot="title" title="导入Excel"></title-area>
            <div style="margin-bottom: 10px;">
                <span style="margin-right: 10px;">1：下载导入模板</span>
                <el-button type="text" icon="el-icon-document" @click="downloadTemplate">下载</el-button>
            </div>
            <div class="file">
                <div class="file-title">2：上传导入文件</div>
                <el-upload
                    accept=".xlsx, .xls"
                    :action="uploadUrl"
                    :multiple="false"
                    :limit="1"
					:data="{ }"
                    :headers="{ Authorization: 'Bearer ' +  userToken }"
                    :file-list="fileList"
                    :on-success="fileSuccess"
                    :on-exceed="fileExceed"
                    :on-error="fileError"
                    :before-upload="fileBefore"
                >
                    <el-button type="text" icon="el-icon-upload">点击上传</el-button>
                    <div slot="tip" class="el-upload__tip">只能上传Excel文件，且不超过20M</div>
                </el-upload>
            </div>
        </el-dialog>
    </div>
</template>

<script>
    import Cookies from 'js-cookie'
    import { getValidTplUrlByCode } from '@/api/excel-tpl'
    import { openLink } from '@/utils/open-link'
	import { limitFileName,limitFileSize } from '@/settings'
    export default {
        name: 'UploadExcel',
        props: {
            url: {
                type: String,
                default: ''
            },
            type: {
                type: String,
                default: ''
            },
        },
        data() {
            return {
                // distributor/excel-upload
                uploadDialog: false,
                fileList: [],
                uploadUrl: process.env.VUE_APP_BASE_API + this.url
            }
        },
        computed: {
        	userToken: () => Cookies.get('TOKEN')
        },
        methods: {
            fileBefore(file) {
            	let xls = 'application/vnd.ms-excel',
            		xlsx = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            		isType = file.type === xls || file.type === xlsx,
            		isLt20M = file.size < limitFileSize,
					isLength = file.name.length < limitFileName;

            	if (!isType) this.$message.error('仅支持上传Excel文件！');
            	if (!isLt20M) this.$message.error('上传文件不能超过20M！');
				if (!isLength) this.$message.error('图片名称过长，请修改后再上传');
            	return isType && isLt20M && isLength;
            },
            fileExceed() {
            	this.$message.error('请先删除已有文件！')
            },
            fileError() {
            	this.$message.error('上传文件失败！')
            },
            fileSuccess(res) {
                console.log(this.uploadUrl);
            	if (res.code === 200) {
            		this.$message({
            			type: 'success',
            			message: '上传文件成功',
            			duration: 1300,
            			onClose: () => {
            				this.fileList = [];
            				this.uploadDialog = false;
            				this.$emit('success');
            			}
            		})
            	} else {
            		this.fileList = [];
            		this.$message.error(res.message)
            	}
            },
            downloadTemplate() {
                getValidTplUrlByCode(this.type).then(res => {
					if (res && res.hasOwnProperty('url')) {
						if (res.url == null || res.url.indexOf("http") != 0) {
						    return this.$message.error("模板地址未配置");
						}
						openLink(res.url, res.docName);
					} else {
						this.$message.warning('暂无下载链接');
					}
                })
            }
        }
    }
</script>

<style scoped>
	::v-deep .el-dialog__body {
        padding: 20px 38px;
    }
    .file {
        display: flex;
        align-items: flex-start;
    }
    .file-title {
        margin-right: 10px;
        margin-top: 8px;
    }
    .excel-box li {
    	font-size: 14px;
    	height: 30px;
    }
</style>
