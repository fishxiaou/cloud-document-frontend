let __chart = [];

const echarts = require('echarts');
require('echarts/theme/macarons');

import resize from '@/mixins/resize';

function __init(obj) {
	const value = obj.value >= 100 ? 100 : (obj.value <= 0 ? 0 : obj.value);
	return {
		tooltip: {
			trigger: 'item',
			formatter: '{a} <br/>{b} : {d}%'
		},
		title: {
			text: obj.title,
			x: 'center',
			y: 'bottom',
			textStyle: {
				color: obj.color,
				fontSize: 12
			}
		},
		series: [
			{
				name: obj.title,
				type: 'pie',
				roseType: false,
				radius: ['55%', '70%'],
				center: ['50%', '45%'],
				avoidLabelOverlap: false,
				animationDuration: 2000,
				label: {
					show: true,
					position: 'center', // 文字显示在中间
					align: 'center',
					fontSize: 24,
					color: obj.color,
					formatter: value + '%',
				},
				data: [
					{
						value: value,
						name: obj.labelCompleted,
						itemStyle: {
							color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
								{ offset: 0, color: obj.colorBegin },
								{ offset: 1, color: obj.colorEnd },
							])
						},
						emphasis: {
							itemStyle: {
								color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
									{ offset: 0, color: obj.colorBegin },
									{ offset: 1, color: obj.colorEnd },
								])
							}
						}
					},
					{
						value: 100 - value,
						name: obj.labelUndone,
						itemStyle: {
							 color: '#E9F2FF'
						},
						emphasis: {
							itemStyle: {
								color: '#E9F2FF'
							}
						}
					}
				]
			}
		]
	};
};

export default {
	mixins: [resize],
	beforeDestroy() {
		for (let item of __chart) {
			if (item) {
				item.dispose();
				item = null;
			}
		}
	},
	methods: {
		initEcharts({
			data = [], // 对应渲染的数据
			init = true, // 是否初始化
			index = null, // 索引 - 更新对应的图表 
		} = {}) {
			for (let i in data) {
				if (init) __chart[i] = echarts.init(document.getElementById(data[i].id));
				__chart[i].setOption(__init(data[i]));
			}
		}
	}
}