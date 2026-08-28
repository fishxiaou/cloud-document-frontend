<template>
	<div>
		<el-upload
			ref="upload"
			:action="uploadUrl"
			:limit="limit"
			:multiple="false"
			:data="{}"
			:headers="{ Authorization: 'Bearer ' +  userToken }"
			:on-success="successFile"
			:before-upload="beforeUpload"
			:file-list="fileList"
			:on-exceed="exceedFile"
			:on-error="errorFile"
			:on-preview="previewFile"
			:list-type="type"
			:on-remove="removeFile"
		>
			<el-button size="small" type="primary">点击上传</el-button>
			<div slot="tip" class="el-upload__tip">{{ tip }}</div>
		</el-upload>

		<el-image-viewer v-show="showViewer" :z-index="3100" :on-close="closeViewr" :url-list="[previewUrl]"></el-image-viewer>
	</div>
</template>

<script>
	let __listType = null;
	const __type = ['image/jpeg','image/png','image/gif'];
	import _ from 'lodash';
	import Cookies from 'js-cookie';
	import { limitFileName,limitFileSize,limitImageSize } from '@/settings'
	import ElImageViewer from 'element-ui/packages/image/src/image-viewer';
	import { openLink } from '@/utils/open-link';
	import { isImage } from '@/utils/validate';
	export default {
		name: 'UploadFile',
		components: {
			ElImageViewer
		},
		props: {
			limit: {
				type: Number,
				default: 1
			},
			file: {
				type: Array,
				default() {
					return []
				}
			},
			type: {
				type: String,
				default: 'text',
			},
			tip: {
				type: String,
				default: '上传文件不能超过60M',
			}
		},
		data() {
			return {
				uploadUrl: '',
				fileList: [],
				showViewer: false,
				previewUrl: ''
			}
		},
		watch: {
			file: {
				deep: true,
				immediate: true,
				handler(newVal) {
					this.fileList = newVal
				}
			},
		},
		computed: {
			userToken: () => Cookies.get('TOKEN')
		},
		mounted() {
			this.uploadUrl = process.env.VUE_APP_FILE_API + Cookies.get('ENT_CODE');
			__listType = _.cloneDeep(this.type);
		},
		methods: {
			beforeUpload(file) {
				const limitLength = file.name.length < limitFileName;
				let limitSize = null, limitType = null, tips = '';
				switch (__listType) {
					case 'picture':
						tips = '500Kb';
						limitSize = file.size < limitImageSize;
						limitType = __type.includes(file.type);
						break;

					case 'text':
						tips = '60M';
						limitSize = file.size < limitFileSize;
						limitType = file.type !== 'text/plain';
						break;
				}
				if (!limitType) this.$message.error('上传文件类型错误');
				if (!limitSize) this.$message.error(`上传文件不能超过${tips}`);
				if (!limitLength) this.$message.error('图片名称过长，请修改后再上传');
				this.$emit('before', file);
				return limitType && limitSize && limitLength;
			},
			successFile(file) {
				if (file.status === 200) {
					console.log(file);
					this.$emit('success', file)
				} else {
					this.$message.error('上传失败')
					this.fileList = []
				}
			},
			exceedFile() {
				this.$message.error(`最多上传${this.limit}个文件`)
			},
			errorFile() {
				this.$message.error('上传失败')
				this.fileList = []
			},
			previewFile(file) {
				const isType = file.hasOwnProperty('raw') ? __type.includes(file.raw.type) : isImage(file.url)
				if (isType) {
					this.previewUrl = file.url
					this.showViewer = true
				} else {
				    openLink(file.url, file.name);
				}
			},
			closeViewr() {
				this.showViewer = false;
			},
			removeFile(file, fileList) {
				this.$emit('remove', file, fileList)
			}
		}
	}
</script>
