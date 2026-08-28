<template>
	<el-button type="primary" icon="el-icon-download" :loading="exportLoading" @click="isStream ? getStreamTable() : getTable()">导出Excel</el-button>
</template>

<script>
import request from '@/utils/request';
export default {
	name: 'ExportExcel',
	props: {
		// 文件名称
		name: {
			type: String,
			default: ''
		},
		// execl数据
		url: {
			type: String,
			default: ''
		},
    //请求方式
    method:{
      type: String,
      default: 'post'
    },
		// 参数
		param: {
			type: Object,
			default() {
				return {};
			}
		},
		// 表头数据
		label: {
			type: Object,
			default() {
				return {};
			}
		},
		// 是否为文件流导出
		isStream: {
			type: Boolean,
			default: false
		},
	},
	watch: {
		param: {
			deep: true,
			immediate: true,
			handler(newVal) {
				this.paramData = newVal
			}
		},
	},
	data() {
		return {
			exportLoading: false,
			table: [],
			num: 1,
			paramData: {},
			totalpages: 0,
		};
	},
	methods: {
		getStreamTable() {
			request({
				url: this.url,
				method: this.method,
				responseType: 'arraybuffer',
				data: {
					...this.paramData,
					pageSize: 2,
					stream: true,
				}
			}).then(res => {
				if (res.byteLength <= 44) {
					this.$message.warning('暂无数据导出');
				} else {
					const data = window.URL.createObjectURL(new Blob([res], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}))
					const link = document.createElement('a')
					link.style.display = 'none'
					link.href = data
					link.setAttribute('download', this.name)
					document.body.appendChild(link)
					link.click()
					document.body.removeChild(link)
				}
			});
		},
		getTable() {
			this.exportLoading = true;
			if (this.num <= this.totalpages || this.totalpages === 0) {
				this.sendHttp().then(res => {
					if (res.content && res.content.length > 0) {
						this.num += 1;
						this.totalpages = res.totalpages;
						this.table = this.table.concat(res.content);
						this.getTable();
					} else {
						this.handerExport();
					}
				}).catch(() => {
					this.exportLoading = false;
				});
			} else {
				this.handerExport();
			}
		},
		sendHttp() {
			return request({
				url: this.url,
				method: 'post',
				data: {
					...this.paramData,
					pageSize: 200,
					pageNumber: this.num,
					loading: false,
				}
			});
		},
		handerExport() {
			if (this.table.length === 0) {
				this.exportLoading = false;
				this.$message.warning('暂无数据导出');
				return;
			}
			import('./exportExcel.js').then(excel => {
				let filterVal = [],
					header = [];
				for (let key in this.label) {
					filterVal.push(key);
					header.push(this.label[key]);
				}
				let data = this.table.map(item => filterVal.map(option => item[option]));
				excel.export_json_to_excel({ header, data, filename: this.name });
				this.exportLoading = false;
			});
		}
	}
};
</script>
