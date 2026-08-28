<template>
    <div>
        <el-button type="text" v-for="(item, index) in btnList" :key="index" @click.stop="clickBtn(item, index)">{{ item }}</el-button>
    </div>
</template>

<script>
    export default {
        name: 'ButtonArea',
        props: {
            btn: {
                type: Array,
                default() {
                    return ['编辑', '删除']
                }
            },
			// 是否返回文本
			isTxt: {
				type: Boolean,
				default: false
			} 
        },
        data() {
            return {
                btnList: []
            }
        },
        watch: {
            btn: {
            	immediate: true,
            	handler(newVal) {
            		this.btnList = newVal.filter(item => item)
            	}
            }
        },
        methods: {
            clickBtn(item, index) {
                this.$emit('clickBtn', this.isTxt ? item : index)
            }
        }
    }
</script>
