<template>
    <div class="app-content">
        <org-select class="search-input" @clearInput="clearInput" @clickLine="handleRowClick"></org-select>
        <div class="line">
            <div class="line-item" v-for="(item, index) in line" :key="index" :style="{ 'background-image': item.bg }">
                <svg-icon class-name="index-icon" :icon-class="item.icon"></svg-icon>
                <div class="line-item-right">
                    <div class="line-title">{{ item.label }}</div>
                    <div class="line-value overflow-hidden">{{ item.value }}</div>
                </div>
            </div>
        </div>

        <div class="content">
            <div class="item" style="width: 40%;">
                <div class="title">
                    <svg-icon class-name="title-icon" icon-class="ico_produce"></svg-icon>
                    <span class="title-text">数据</span>
                </div>
                <div class="produce">
                    <div class="produce-item" v-for="(item, index) in produce" :key="index">
                        <div class="produce-box">
                            <div class="produce-value overflow-hidden">{{ item.value }}</div>
                            <div class="produce-symbol" v-show="produce.length - 1 !== index">%</div>
                        </div>
                        <div class="produce-title">{{ item.label }}</div>
                    </div>
                </div>
                <div class="switch">
                    <div
                        class="switch-item pointer"
                        v-for="(item, index) in switchBtn"
                        :key="index"
                        :class="{ 'switch-select': switchSelect == index }"
                        @click="switchItem(index)"
                    >
                        {{ item }}
                    </div>
                </div>
                <div id="produce" class="produce-echarts"></div>
                <div id="troduce" class="through-echarts"></div>
            </div>

            <div style="width: calc(60% - 40px);">
                <div class="item">
                    <div class="title">
                        <svg-icon class-name="title-icon" icon-class="ico_output"></svg-icon>
                        <span class="title-text">数据</span>
                    </div>
                    <div class="yield">
                        <div id="yield" class="yield-echarts" style="width: 190px;"></div>
                        <div class="yield-legend">
                            <div class="yield-legend-item" v-for="(item, index) in yieldLegend" :key="index">
                                <div class="yield-legend-icon" :style="{background: item.bg}"></div>
                                <div class="yield-legend-title">{{item.label}}</div>
                                <div class="yield-legend-value">{{item.value + (yieldLegend.length - 1 === index ? '%' : '')}}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="item" style="margin-top: 15px;">
                    <div class="title">
                        <svg-icon class-name="title-icon" icon-class="ico_quality2"></svg-icon>
                        <span class="title-text">数据</span>
                    </div>
                    <div class="quality" v-for="(item, index) in quality" :key="index">
                        <div class="quality-title">
                            <span class="quality-title-font">{{item.label}}</span>
                            <span class="quality-title-value">{{item.value}}</span>
                        </div>
                        <el-progress :stroke-width="10" :show-text="false" :percentage="item.percentage" :color="item.bg"></el-progress>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
let __is_init = true;
import OrgSelect from '@/components/OrgSelect';
import * as api from '@/api/index';
import { formatNum } from '@/utils/common-utils';
import pieEcharts from '@/mixins/pieEcharts';
export default {
    name: 'Index',
    mixins: [pieEcharts],
    components: {
        OrgSelect,
    },
    data() {
        return {
            line: [
                {
                    icon: 'home_ico_task',
                    bg: 'linear-gradient(to bottom right, #FD716B, #FBA555)',
                    label: '待处理任务',
                    value: 0
                },
                {
                    icon: 'home_ico_order',
                    bg: 'linear-gradient(to bottom right, #448DFD, #69CBF7)',
                    label: '待处理工单',
                    value: 0
                },
                {
                    icon: 'home_ico_unaudited',
                    bg: 'linear-gradient(to bottom right, #04C6BA, #62E4CB)',
                    label: '未审核工单',
                    value: 0
                },
                {
                    icon: 'home_ico_unaudited',
                    bg: 'linear-gradient(to bottom right, #877DFF, #6CB4FF)',
                    label: '待入库数',
                    value: 0
                }
            ],
            produce: [
                {
                    label: '直通率',
                    value: 0
                },
                {
                    label: '合格率',
                    value: 0
                },
                {
                    label: '报废数',
                    value: 0
                }
            ],
            yieldLegend: [
                {
                    bg: '#e2efff',
                    label: '计划产量',
                    value: 0
                },
                {
                    bg: '#3a93ff',
                    label: '实际产量',
                    value: 0
                },
                {
                    bg: 'linear-gradient(to bottom right, #e2efff 0%, #e2efff 50%, #3a93ff 51%, #3a93ff 100%)',
                    label: '计划完成率',
                    value: 0
                }
            ],
            quality: [
                {
                    bg: '#F57C49',
                    label: '不合格批次',
                    value: 0,
                    percentage: 0
                },
                {
                    bg: '#3A93FF',
                    label: '待检验批次',
                    value: 0,
                    percentage: 0
                },
                {
                    bg: '#00C9BE',
                    label: '已检验批次',
                    value: 0,
                    percentage: 0
                }
            ],
            switchBtn: ['本月', '本年', '近3天'],
            switchSelect: 0,
            orgId: 0,
			date_keyword: 'month'
        };
    },
    mounted() {
        this.pageInit();
    },
    methods: {
        pageInit() {
            // const obj = {
            //     orgId: this.orgId,
            //     date_keyword: this.date_keyword,
            // };
            // api.getIndex(obj).then(res => {
            //     // 顶部统计
            //     this.line[0].value = formatNum(res.index_count.no_dispose_scheduling)
            //     this.line[1].value = formatNum(res.index_count.no_dispose_order)
            //     this.line[2].value = formatNum(res.index_count.no_test_order)
            //     this.line[3].value = formatNum(res.index_count.wait_store_qty)

            //     // 生产
            //     this.produce[0].value = formatNum(res.schedule_count.through_prob)
            //     this.produce[1].value = formatNum(res.schedule_count.pass_prob)
            //     this.produce[2].value = formatNum(res.schedule_count.break_qty)

            //     // 产量
            //     this.yieldLegend[0].value = formatNum(res.schedule_count.plan_qty)
            //     this.yieldLegend[1].value = formatNum(res.schedule_count.complete_qty)
            //     let completionRate = 0
            //     if (res.schedule_count.complete_qty != 0) {
            //         completionRate = (res.schedule_count.complete_qty / res.schedule_count.plan_qty) * 100
            //     }
            //     this.yieldLegend[2].value = formatNum(completionRate)
				
            //     // 品质
            //     this.quality[0].value = formatNum(res.batch_count.no_pass_batch)
            //     let no_pass_batch = 0
            //     if (res.batch_count.pass_batch != 0) {
            //         no_pass_batch = (res.batch_count.no_pass_batch / res.batch_count.pass_batch) * 100
            //     }
            //     this.quality[0].percentage = formatNum(no_pass_batch)

            //     this.quality[1].value = formatNum(res.batch_count.no_test_batch)
            //     this.quality[2].value = formatNum(res.batch_count.pass_batch)
            //     let no_test_batch = 0, pass_batch = 0
            //     if (res.batch_count.complete_batch != 0) {
            //         no_test_batch = (res.batch_count.no_test_batch / res.batch_count.complete_batch) * 100
            //         pass_batch = (res.batch_count.pass_batch / res.batch_count.complete_batch) * 100
            //     }
            //     this.quality[1].percentage = formatNum(no_test_batch)
            //     this.quality[2].percentage = formatNum(pass_batch)

            //     // 图表
			// 	this.getEcharts([
			// 		res.schedule_count.progress,
			// 		this.produce[0].value,
			// 		this.yieldLegend[2].value
			// 	])
            // })
        },
        handleRowClick(row) {
            this.orgId = row.id
            this.pageInit()
        },
        clearInput() {
            this.orgId = 0
            this.pageInit()
        },
        switchItem(index) {
            this.switchSelect = index;

            let key = '';
            switch (index) {
                case 0:
                    key = 'month';
                    break;

                case 1:
                    key = 'year';
                    break;

                case 2:
                    key = 'threeday';
                    break;
            }
            this.date_keyword = key;
			__is_init = false
			this.pageInit();
        },
		getEcharts(val) {
			const obj = [
				{
					id: 'produce',
				    title: '实际完成进度',
				    color: '#7C7ADE',
				    colorBegin: '#728EFF',
				    colorEnd: '#8579E0',
				    value: val[0] || 0,
				    labelCompleted: '已完成',
				    labelUndone: '未完成',
				},
				{
					id: 'troduce',
				    title: '直通率',
				    color: '#FCA249',
				    colorBegin: '#FE9447',
				    colorEnd: '#F9B34A',
				    value: val[1] || 0,
				    labelCompleted: '已完成',
				    labelUndone: '未完成',
				},
				{
					id: 'yield',
				    title: '产量',
				    color: '#3A93FF',
				    colorBegin: '#1890ff',
				    colorEnd: '#3A93FF',
				    value: val[2] || 0,
				    labelCompleted: '已完成',
				    labelUndone: '未完成',
				}
			]
			this.initEcharts({ 
				data: obj, 
				init: __is_init
			});
		}
    }
};
</script>

<style lang="scss" scoped>
.line {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-top: 13px;
    margin-bottom: 15px;
    .line-item {
        display: flex;
        align-items: center;
        border-radius: 8px;
        width: calc((100% - 60px) / 4);
        box-shadow: 1px 1px 8px 0px #dce4f2;
        .index-icon {
            font-size: 56px;
            margin: 0 25px;
            margin-top: -3px;
        }
        .line-item-right {
            color: #ffffff;
            margin: 25px 0;
            width: calc(100% - 106px);
            .line-title {
                font-size: 12px;
                margin-bottom: 5px;
            }
            .line-value {
                font-size: 38px;
                font-weight: bold;
            }
        }
    }
}
.content {
    display: flex;
    justify-content: space-between;
    .item {
        padding: 20px 15px;
        background: #ffffff;
        border: 1px solid rgba(117, 151, 207, 0.1);
        border-radius: 13px;
        box-shadow: 1px 1px 8px 0px #dce4f2;
        .title {
            display: flex;
            align-items: center;
            .title-icon {
                font-size: 24px;
            }
            .title-text {
                font-size: 14px;
                margin-left: 5px;
            }
        }
        .produce {
            display: flex;
            justify-content: space-between;
            margin: 30px 0;
            .produce-item {
                width: calc((100% - 20px) / 3);
                .produce-box {
                    display: flex;
                    align-items: flex-end;
                    justify-content: center;
                    .produce-value {
                        font-size: 38px;
                        font-weight: bold;
                        color: #2d405e;
                    }
                    .produce-symbol {
                        font-size: 16px;
                        margin-bottom: 5px;
                    }
                }
                .produce-title {
                    color: #778197;
                    transform: scale(0.8);
                    text-align: center;
                    margin-top: 5px;
                }
            }
        }
        .switch {
            display: flex;
            padding-left: 8%;
            margin-top: 15%;
            .switch-item {
                color: #3a93ff;
                border-radius: 4px;
                background: #e9f2ff;
                width: 70px;
                padding: 8px 0;
                margin-right: 15px;
                text-align: center;
                &:last-child {
                    margin-right: 0;
                }
            }
        }
        .yield {
            display: flex;
            .yield-legend {
                margin-top: 30px;
                margin-left: 20px;
                .yield-legend-item {
                    display: flex;
                    align-items: center;
                    margin-bottom: 10px;
                    .yield-legend-icon {
                        width: 12px;
                        height: 12px;
                        margin-right: 10px;
                    }
                    .yield-legend-title {
                        width: 80px;
                        color: #778197;
						margin-right: 10px;
                    }
                    .yield-legend-value {
                        color: #2d405e;
                        font-size: 22px;
                        font-weight: bold;
                    }
                }
            }
        }
        .quality {
            margin-top: 10px;
            margin-bottom: 15px;
            margin-left: 24px;
            .quality-title {
                display: flex;
                align-items: flex-end;
                margin-bottom: 10px;
                .quality-title-font {
                    color: #778197;
                    margin-bottom: 4px;
                    margin-right: 10px;
                }
                .quality-title-value {
                    color: #2d405e;
                    font-size: 22px;
                    font-weight: bold;
                }
            }
        }
    }
}
.produce-echarts,
.through-echarts,
.yield-echarts {
    width: 50%;
    height: 240px;
    display: inline-block;
}
.produce-echarts,
.through-echarts, {
    margin-top: 7%;
}
.switch-select {
    background: #3a93ff !important;
    color: #ffffff !important;
}
</style>
