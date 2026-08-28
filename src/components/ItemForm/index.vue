<template>
	<el-form class="line-form margin-line" label-position="top" :model="formInfo">
	    <el-form-item v-for="(item, i) in formList" :key="i">
	        <el-form-item :label="option.label" v-for="(option, j) in item" :key="option.field">
				<el-switch v-model="option.value" v-if="typeof option.value === 'boolean'" disabled></el-switch>
				<el-input class="input_not-modify" :type="option.label === '备注' ? 'textarea' : 'text'" :placeholder="option.isTime ? '系统自动生成' : ''" :value="format(option)" v-else></el-input>
	        </el-form-item>
	    </el-form-item>
	</el-form>
</template>

<script>
	export default {
		name: 'ItemForm',
		props: {
			field: {
				type: Array,
				default() {
					return []
				}
			},
			formData: {
				type: Object,
				default() {
					return {}
				}
			},
			isTime: {
				type: Boolean,
				default: true
			}
		},
		data() {
			return {
				formList: [],
				formInfo: {}
			}
		},
		watch: {
			formData: {
				deep: true,
				immediate: true,
				handler: function(newVal) {
					this.init(this.field, newVal);
				}
			}
		},
		methods: {
			init(list, data) {
				const time = [
					{
						label: '创建人',
						field: 'createBy',
						isTime: true
					},
					{
						label: '更新人',
						field: 'updateBy',
						isTime: true
					},
					{
						label: '创建时间',
						field: 'createTime',
						isTime: true
					},
					{
						label: '更新时间',
						field: 'updateTime',
						isTime: true
					}
				];
				if (this.isTime) list = list.concat(time);
				let newArr = []; 
				list.forEach((item, index) => {
					const page = Math.floor(index / 4);
					if (!newArr[page]) newArr[page] = [];
					newArr[page].push({
						...item,
						value: data.hasOwnProperty(item.field) ? data[item.field] : ''
					});
				});
				this.formList = newArr;
			},
			format(obj) {
				if (obj.hasOwnProperty('filters')) {
					const filtersFun = this.$parent.$options.filters[obj.filters];
					return filtersFun(obj.value);
				} else {
					return obj.value.toString();
				};
			}
		}
	}
</script>
