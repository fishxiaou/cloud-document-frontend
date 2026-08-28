import _ from 'lodash'
import axios from 'axios'
import store from '@/store'
import router from '@/router'
import { Message, MessageBox, Loading } from 'element-ui'
import qs from 'qs';
import {dataTrim} from './common-utils';

let showLoading = false,
	needLoadingRequestCount = 0,
	loading = null;

const tryCloseLoading = () => {
    if (needLoadingRequestCount === 0) loading.close()
}
/**
 * 展示满屏loading
 */
function showFullScreenLoading() {
    if (needLoadingRequestCount === 0) {
        loading = Loading.service({
            lock: true,
            fullscreen: true,
            // text: '加载中……',
            // background: 'rgba(0, 0, 0, 0.4)'
            background: 'rgba(255, 255, 255, 0.7)'
        })
    }
    needLoadingRequestCount++
	showLoading = true
}
/**
 * 隐藏满屏loading
 * @returns
 */
function tryHideFullScreenLoading() {
    if (needLoadingRequestCount <= 0) return
    needLoadingRequestCount--
    if (needLoadingRequestCount === 0) _.debounce(tryCloseLoading, 1000)()
}

/**
 * 创建axios实例
 */
const requestHandler = axios.create({
	baseURL: process.env.VUE_APP_BASE_API + process.env.VUE_APP_API_PREFIX,
	timeout: 820000,
	// paramsSerializer 是一个负责 params 序列化的函数
    // (e.g. https://www.npmjs.com/package/qs, http://api.jquery.com/jquery.param/)
	paramsSerializer: (params) => {
		return qs.stringify(params, {arrayFormat: 'repeat'})
	}
})

/**
 * 请求拦截器
 */
requestHandler.interceptors.request.use(
	config => {

		// token身份令牌
		if (store.getters.token) config.headers['Authorization'] = 'Bearer ' + store.getters.token;

		// 不传参数则默认开启loading
		if (_.isEmpty(config.data) && _.isEmpty(config.params)) {
            showFullScreenLoading();
		} else {
			 // 对 data、params进行任意转换处理
			if (!_.isEmpty(config.data)) {
				// 清除参数值的空格
				config.data = dataTrim(config.data);
			}
			if (!_.isEmpty(config.params)) {
				// 清除参数值的空格
				config.params = dataTrim(config.params);
			}
			// 传了参数，但没有loading则认开启
            if (!config.data?.hasOwnProperty('loading')) showFullScreenLoading();
			// 去除loading
			// if (config.data?.hasOwnProperty('loading')) delete config.data.loading;
			if (config.data && config.headers['Content-Type'] === 'application/x-www-form-urlencoded;charset=UTF-8') {
				config.data = qs.stringify(config.data, { arrayFormat: 'repeat' });
			}
		}

		return config;
	},
	error => {
        console.log('===== begin: request ======');
		console.log('request：' + error)
        console.log('===== end: request ======');

		return Promise.reject(error)
	}
)

/**
 * 响应拦截器
 */
requestHandler.interceptors.response.use(
	response => {
        if (showLoading) tryHideFullScreenLoading();

		const res = response?.data

		if (!res?.hasOwnProperty('code')) {
			return res
		} else if (res.code !== 200 && res.code !== 204) {
			switch (res.code) {
				case 401:
					MessageBox.confirm(res.message, '系统提示', {
						type: 'warning',
						showClose: false,
						closeOnClickModal: false,
						closeOnPressEscape: false,
						showCancelButton: false
					}).then(async () => {
						await store.dispatch('user/resetToken');
						router.push('/login');
					})
					break;
				case 403:
					Message.warning(res.message);
					break;
				case 599:
					Message.warning("用户名或密码错误");
					break;
				default:
					Message.error(res.message || '未知错误，请联系管理员');
			}

			return Promise.reject(new Error(res.message || '未知错误，请联系管理员'));
		} else {
			return res.data;
		}
	},
	error => {
        if (showLoading) tryHideFullScreenLoading();

		if (error && error.response) {
			switch (error.response.status) {
				case 400:
					error.message = '错误请求';
					break;
				case 403:
					error.message = '拒绝访问，没有权限';
					break;
				case 404:
					error.message = '请求错误,未找到该资源';
					break;
				case 405:
					error.message = '请求方法未允许';
					break;
				case 408:
					error.message = '请求超时';
					break;
				case 500:
					error.message = '服务器端出错';
					break;
				case 501:
					error.message = '网络未实现';
					break;
				case 502:
					error.message = '网络错误';
					break;
				case 503:
					error.message = '服务不可用';
					break;
				case 504:
					error.message = '网络超时';
					break;
				case 505:
					error.message = 'http版本不支持该请求';
					break;
				default:
					error.message = `未知错误${error.response.status}`;
			}
		} else {
			error.message = "连接到服务器失败";
		}

		Message.error(error.message || 'Error')

        console.log('===== begin: response ======');
		console.log('err：' + error)
        console.log('===== end: response ======');

		return Promise.reject(error)
	}
)

/**
 * 导出axios对象
 */
export default requestHandler
