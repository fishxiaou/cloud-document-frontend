<template>
    <div class="title">
        <div class="title-box" v-show="title">
            <div class="title-icon"></div>
            <div>{{ title }}</div>
        </div>
		<div class="icon-line">
            <div class="title-svg-icon pointer" v-for="(item, index) in btn" :key="index" :style="{ background: item.bg,display:item.isShow }" @click="clickBtn(item.title)">
				<template v-if="item.icon.includes('el-icon')">
					<i :class="item.icon"></i>
				</template>
				<template v-else>
					<svg-icon :icon-class="item.icon"></svg-icon>
				</template>
                <span>{{ item.title }}</span>
            </div>
		</div>
    </div>
</template>

<script>
    import { debounce } from '@/utils/common-utils'
    export default {
        name: 'TitleArea',
        props: {
            title: {
                type: String,
                default: ''
            },
            btn: {
                type: Array,
                default() {
					return []
				}
            },
        },
        methods: {
            clickBtn: debounce(function(txt) {
                this.$emit('clickBtn', txt);
            })
        }
    }
</script>

<style lang="scss" scoped>
    .title {
        height: 30px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        .title-box {
            display: flex;
            align-items: center;
            height: inherit;
            .title-icon {
                width: 3px;
                height: 40%;
                background: #1890ff;
                margin-right: 15px;
            }
        }
        .icon-line {
            display: flex;
            .title-svg-icon {
                color: #FFFFFF;
                font-size: 12px;
                display: flex;
                justify-content: center;
                align-items: center;
                margin-right: 10px;
                padding: 9px 15px;
                border-radius: 3px;
                line-height: 1;
                span {
                    margin-left: 5px;
                }
                &:last-child {
                    margin-right: 0;
                }
            }
        }
    }
</style>
