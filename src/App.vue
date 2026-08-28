<template>
  <div id="app" v-cloak>
    <router-view />
  </div>
</template>

<script>
import Cookies from 'js-cookie'

export default {
  name: "App",
  created() {
    console.log("Created");
    // const externalParams = sessionStorage.getItem("externalParams") || {};
    const externalParams = Cookies.get("EXTERNAL_PARAMS") ? JSON.parse(Cookies.get("EXTERNAL_PARAMS")) : {};
    try {
      /**
       * @description 判断是否为外部链接,并保存外部系统参数
       * @author wuzhou 2023.06.13
       */
      const params = this.getParameters(window.location.href);
      this.$store.dispatch("app/toggleExternalParams", params);

      // 外部链接,跳转登录,确保重新登陆
      if (params.flag == 2) {
        (async () => {
          //  同一个集团同一个供应商token缓存不重新登录
          if (
            Object.keys(externalParams).length ||
            params.vcode != externalParams.vcode ||
            params.vname != externalParams.vname ||
            params.clientid != externalParams.clientid ||
            params.group != externalParams.group
          ) {
            await this.$store.dispatch("user/logout");
            if (location.protocol == 'https:') {
              Cookies.set('EXTERNAL_PARAMS', params, {
                sameSite: 'none', secure: true
              });
            } else {
              Cookies.set('EXTERNAL_PARAMS', params);
            }
            this.$router.push("/login");
          } else {
            // 默认跳转 path 编码对应的页面
            this.$router.push(this.getRouteByPath(params.path));
          }
        })();
      }
    } catch (e) {
      /**
       * @description throw exception
       **/
      console.warn(e);
      // throw new Error(e);
    }
  },
  methods: {
    /**
     * @description 获取URL参数转对象
     * @param {*} URL window.location.href
     * @author wuzhou 2023.06.13
     * @returns {Object}
     */
    getParameters(URL) {
      return URL.includes('?') ? JSON.parse(
        `{"${decodeURI(URL.split("?")[1])
          .replace(/"/g, '\\"')
          .replace(/&/g, '","')
          .replace(/=/g, '":"')}"}`
      ) : {};
    },
    /**
     * @description 根据 path 编码,获取对应路由
     * @param {String} path - 约定编码 (30010 - 文档管理列表; 30011 - 文档管理详情(需要文档参数); 30012 - 独立的不带菜单栏的文档管理详情(需要文档参数))
     * @author wuzhou 2023.06.16
     * @returns {String} vue route
     */
    getRouteByPath(path) {
      let route = null;
      switch (path) {
        case "30010": //文档管理列表
          route = "/file/fileAdmin/list";
          break;
        case "30011": //文档管理详情
          route = "/file/fileAdmin/edit";
          break;
        case "30012": //独立的不带菜单栏的文档管理详情
          route = "/files";
          break;
        case "30013": //独立的不带菜单栏的采购单列表
          route = "/purchaseOrderList";
          break;
        case "30014":
          route = "/XXfile";
          break;
        case "30015":
          route = "/XXfile";
          break;
      }
      console.log("getRouteByPath", route);
      return route;
    },
  },
};
</script>

<style>
[v-cloak] {
  display: none !important;
}
::v-deep.el-loading-spinner .circular {
  height: 80px !important;
  width: 80px !important;
}
</style>
