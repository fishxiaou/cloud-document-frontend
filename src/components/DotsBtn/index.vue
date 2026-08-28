<template>
	<div class="display-center">
	    <div class="overflow-hidden" style="max-width: calc(100% - 26px);">{{ txt || '–' }}</div>
	    <div class="icon-btn pointer" @click="clickDots">
	        <div class="icon-btn-item"></div>
	        <div class="icon-btn-item"></div>
	        <div class="icon-btn-item"></div>
	    </div>
	</div>
</template>

<script>
	export default {
		name: 'DotsBtn',
		props: {
			txt: {
			    type: String,
			    default: ''
			},
		},
		methods: {
			clickDots() {
				this.$emit('clickBtn')
			}
		}
	}
</script>

<style scoped lang="scss">
	%align-center {
		display: flex;
		align-items: center;
	}
	.display-center {
		@extend %align-center;
		justify-content: space-between;
	}
	.icon-btn {
		width: 16px;
		height: 16px;
		@extend %align-center;
		justify-content: center;
		&-item {
			width: 3px;
			height: 3px;
			border-radius: 50%;
			background: #3481ff;
			margin-right: 2px;
			&:last-child {
				margin-right: 0;
			}
		}
	}
</style>
