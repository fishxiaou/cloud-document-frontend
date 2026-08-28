import Cookies from 'js-cookie'

const state = {
	device: 'web',
    sidebar: {
        opened: Cookies.get('SIDEBAR_STATUS') ? !!+Cookies.get('SIDEBAR_STATUS') : true,
        withoutAnimation: false
    },
    externalParams: {
        vcode: null,
        path: null,
        itemcode: null,
        orderno: null,
        drawno: null,
        drawrev: null,
        tk: null,
        clientid: null,
    },
    dxfFilePath: null,// pxf文件路径文地存储
    dxfFileName: null,// pxf文件名称文地存储
}

const mutations = {
    TOGGLE_SIDEBAR: state => {
        state.sidebar.opened = !state.sidebar.opened
        state.sidebar.withoutAnimation = false
		Cookies.set('SIDEBAR_STATUS', state.sidebar.opened ? 1 : 0)
    },
    CLOSE_SIDEBAR: (state, withoutAnimation) => {
        Cookies.set('SIDEBAR_STATUS', 0)
        state.sidebar.opened = false
        state.sidebar.withoutAnimation = withoutAnimation
    },
    TOGGLE_DEVICE: (state, device) => {
        state.device = device
    },
    SET_EXTERNALPARAMS: (state, externalParams) => {
        state.externalParams = externalParams
        console.log('SET_EXTERNALPARAMS',externalParams)
    },
    SET_DXFFILEPATH: (state, dxfFilePath) => {
        state.dxfFilePath = dxfFilePath
        console.log('SET_DXFFILEPATH',dxfFilePath)
    },
    SET_DXFFILENAME: (state, dxfFileName) => {
        state.dxfFileName = dxfFileName
        console.log('SET_DXFFILENAME',dxfFileName)
    },
}

const actions = {
    toggleSideBar({ commit }) {
        commit('TOGGLE_SIDEBAR')
    },
    closeSideBar({ commit }, { withoutAnimation }) {
        commit('CLOSE_SIDEBAR', withoutAnimation)
    },
    toggleDevice({ commit }, device) {
        commit('TOGGLE_DEVICE', device)
    },
    toggleExternalParams({ commit }, externalParams) {
        commit('SET_EXTERNALPARAMS', externalParams)
    },
    toggleDXFFILEPATH({ commit }, dxfFilePath) {
        commit('SET_DXFFILEPATH', dxfFilePath)
    },
    toggleDXFFILENAME({ commit }, dxfFileName) {
        commit('SET_DXFFILENAME', dxfFileName)
    }
}

export default {
    namespaced: true,
    state,
    mutations,
    actions
}
