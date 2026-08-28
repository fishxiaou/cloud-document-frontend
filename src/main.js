import Vue from 'vue'

import Cookies from 'js-cookie'

import 'normalize.css/normalize.css' // a modern alternative to CSS resets

import Element from 'element-ui'
import '@/styles/element-variables.scss'

import '@/styles/index.scss' // 公共 css
import '@/utils/rem'

import App from './App'
import store from './store'
import router from './router'

import './icons' // icon
import './permission' // permission control
 
import VueBus from 'vue-bus'
Vue.use(VueBus)

import TitleArea from './components/TitleArea'
Vue.component('TitleArea', TitleArea)

import BtnArea from './components/BtnArea'
Vue.component('BtnArea', BtnArea)

Vue.use(Element, {
    size: 'small', // 设置 element-ui 控件的默认大小
})

Vue.config.productionTip = false

new Vue({
    el: '#app',
    router,
    store,
    render: h => h(App)
})
