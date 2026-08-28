<template>
	<el-popover ref="popover" placement="bottom" trigger="click" @show="popoverOpen">
		<el-input type="text" placeholder="搜索字段（拖拽字段进行排序）" v-model="moveVal" @change="moveInput" />
		<vuedraggable class="move" animation="300" v-model="tableColumnList">
			<div class="move-item display-align-center" v-for="(item, index) in tableColumnList" :key="index" v-show="item.show">
				<el-switch v-model="item.switch"></el-switch>
				<div class="move-item-text">{{ item.label }}</div>
			</div>
		</vuedraggable>
		<div class="move-btn">
			<el-button type="primary" @click="popoverSave">保存</el-button>
			<el-button @click="popoverRest">重置</el-button>
		</div>
		<span slot="reference" class="pointer" @click="clickBtn">
			<span style="margin-right: 5px;">序号</span>
			<i class="el-icon-s-operation move-icon"></i>
		</span>
	</el-popover>
</template>

<script>
import vuedraggable from 'vuedraggable';
export default {
	name: 'FilterArea',
	components: {
		vuedraggable
	},
	props: {
		list: {
			type: Array,
			default() {
				return [];
			}
		}
	},
	watch: {
		list: {
			deep: true,
			immediate: true,
			handler: function(newVal) {
				this.tableColumnList = newVal;
			}
		}
	},
	data() {
		return {
			moveVal: '',
			tableColumnList: []
		};
	},
	methods: {
		popoverOpen() {
			this.moveVal = '';
			this.$emit('open');
		},
		moveInput() {
			this.$emit('input', {
				value: this.moveVal,
				list: this.tableColumnList
			});
		},
		popoverSave() {
			const list = this.tableColumnList.filter(item => item.switch); // 过滤只开启开关时列
			if (list.length < 2) return this.$message.error('至少要显示两列');
			sessionStorage.setItem(this.$route.path, JSON.stringify(this.tableColumnList));
			this.$refs.popover.showPopper = false;
			this.$emit('save', {
				filterColumn: this.tableColumnList,
				tableColumn: list
			});
		},
		popoverRest() {
			this.moveVal = '';
			this.$emit('rest');
		},
		clickBtn() {
			this.$emit('clickIcon');
		}
	}
};
</script>

<style lang="scss" scoped>
.move {
	margin: 15px 0;
	max-height: 250px;
	overflow: auto;
	cursor: move;
	.move-item {
		height: 38px;
		.move-item-text {
			width: 200px;
			margin-left: 10px;
			display: inline-block;
		}
	}
}
.move-icon {
	transform: rotate(90deg);
}
.move-btn {
	text-align: right;
	margin-right: 15px;
}
</style>
