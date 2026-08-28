import _ from 'lodash'
export function pickerOptions(param = [], type = true) {
	const obj = [
		{
			text: '最近一周',
			value: 7
		},
		{
			text: '最近一个月',
			value: 30
		},
		{
			text: '最近三个月',
			value: 90
		}
	]
	const data = param.length > 0 ? _.assign(obj, param) : obj;
	return {
		shortcuts: [
			{
				text: data[0].text,
				onClick(picker) {
					const end = new Date();
					const start = new Date();
					if (type) start.setTime(start.getTime() - 3600 * 1000 * 24 * data[0].value);
					picker.$emit('pick', type ? [start, end] : start);
				}
			},
			{
				text: data[1].text,
				onClick(picker) {
					const end = new Date();
					const start = new Date();
					start.setTime(start.getTime() - 3600 * 1000 * 24 * data[1].value);
					picker.$emit('pick', type ? [start, end] : start);
				}
			},
			{
				text: data[2].text,
				onClick(picker) {
					const end = new Date();
					const start = new Date();
					start.setTime(start.getTime() - 3600 * 1000 * 24 * data[2].value);
					picker.$emit('pick', type ? [start, end] : start);
				}
			}
		]
	}
}
