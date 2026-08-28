<template>
    <el-dialog ref="dialog" custom-class="popup-table-show" :class="{'popup-padding-top': !isBtn}" :width="width + 'px'" :visible.sync="isShow">
        <div class="title" v-if="isBtn">
            <div>{{title}}</div>
            <el-button type="primary" icon="el-icon-plus" @click="add">添加</el-button>
        </div>
        <title-area slot="title" :title="title" v-else></title-area>
        <el-table border max-height="440" :data="tableData">
            <el-table-column type="index" width="50" label="序号"></el-table-column>
            <el-table-column v-for="(value, key, index) in labelData" :key="index" :label="value" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    <slot :name="key" :row="scope.row">
                        <span>{{ scope.row[key] }}</span>
                    </slot>
                </template>
            </el-table-column>
            <el-table-column label="操作" v-if="btn.length > 0" :width="50 * btn.length">
                <template slot-scope="scope">
                    <btn-area :btn="btn" @clickBtn="clickOpBtn($event, scope.$index, scope.row)"></btn-area>
                </template>
            </el-table-column>
        </el-table>
    </el-dialog>
</template>

<script>
    export default {
        name: 'PopupTableShow',
        props: {
            tableData: {
                type: Array,
                required: true
            },
            labelData: {
                type: Object,
                default() {
					return {}
				}
            },
            width: {
                type: Number,
                default: 800
            },
            title: {
                type: String,
                default: ''
            },
            btn: {
                type: Array,
                default() {
                    return ['删除']
                }
            },
            isBtn: {
                type: Boolean,
                default: true
            },
        },
        data() {
            return {
                isShow: false,
            }
        },
        methods: {
            show() {
                this.isShow = true
            },
            close() {
                this.isShow = false
            },
            add() {
                this.$emit('clickBtn')
            },
            clickOpBtn(type, index, data) {
                this.$emit('clickOpBtn', {
                    type: type,
                    index: index,
                    data: data
                })
            }
        }
    }
</script>

<style>
    .popup-table-show .el-dialog__body {
        padding-bottom: 20px;
    }
    .popup-padding-top .el-dialog__body {
        padding-top: 0;
    }
</style>

<style lang="scss" scoped>
    .title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        > div {
            font-weight: bold;
            font-size: 13px;
        }
    }
</style>
