<template>
    <div class="container" v-show="!fullscreenLoading">
        <img class="left" src="../../assets/login/pc_bg.jpg" alt="" />
        <div class="right">
            <div class="r-container">
                <div class="r-title">登录到您的账户</div>
                <div class="r-icon"></div>
                <el-form ref="loginForm" class="form" :model="loginForm" :rules="loginRules">
                    <el-form-item prop="code">
                        <svg-icon class-name="form-icon" icon-class="login-co" />
                        <el-input v-model="loginForm.code" placeholder="请输入组织号" name="code" type="text" tabindex="1" />
                    </el-form-item>
                    <el-form-item prop="username">
                        <svg-icon class-name="form-icon" icon-class="login-user" />
                        <el-input v-model="loginForm.username" placeholder="请输入账号" name="username" type="text"
                            tabindex="2" />
                    </el-form-item>
                    <el-form-item prop="password">
                        <svg-icon class-name="form-icon" icon-class="login-password" />
                        <el-input :key="passwordType" v-model="loginForm.password" class="password-input"
                            placeholder="请输入密码" name="password" tabindex="3" :type="passwordType"
                            @keyup.enter.native="handleLogin(true)" />
                        <svg-icon class-name="show-pwd" :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'"
                            @click="showPwd" />
                    </el-form-item>
                    <el-button style="width: 100%; height: 30px; margin-bottom: 30px" class="btn" type="primary"
                        :loading="loading" @click.native.prevent="handleLogin(true)">登录</el-button>
                    <el-checkbox v-model="checked">记住账户</el-checkbox>
                </el-form>
            </div>
        </div>
    </div>
</template>

<script>
import Cookies from "js-cookie";
import Crypto from "@/utils/crypto";
import { cookiesTime } from "@/settings";
import { mapGetters } from "vuex";

export default {
    name: "Login",
    data() {
        const validatePassword = (rule, value, callback) => {
            if (value.toString().length === 0) {
                callback(new Error("密码不能为空！"));
            } else if (value.toString().length < 4) {
                callback(new Error("密码不能少于4位数字！"));
            } else {
                callback();
            }
        };
        return {
            loginForm: {
                code: "",
                username: "",
                password: "",
            },
            passwordType: "password",
            checked: false,
            loading: false,
            loginRules: {
                code: [
                    {
                        required: true,
                        trigger: "blur",
                        message: "企业号不能为空！",
                    },
                ],
                username: [
                    {
                        required: true,
                        trigger: "blur",
                        message: "账号不能为空！",
                    },
                ],
                password: [
                    {
                        required: true,
                        trigger: "blur",
                        validator: validatePassword,
                    },
                ],
            },
            redirect: undefined,
            otherQuery: {},
            fullscreenLoading: false,
        };
    },
    watch: {
        $route: {
            immediate: true,
            handler: function (route) {
                const query = route.query;
                if (query) {
                    this.redirect = query.redirect;
                    this.otherQuery = this.getOtherQuery(query);
                }
            },
        },
    },
    computed: {
        ...mapGetters({
            externalParams: "externalParams",
        }),
    },
    created() {
        if (Cookies.get("LOGIN_CHECKED")) {
            const data = Crypto.decrypt(Cookies.get("LOGIN_CHECKED"));
            if (typeof data === "object") {
                this.checked = data.isChecked;
                this.loginForm.code = data.code;
                this.loginForm.username = data.username;
            }
        }
    },
    mounted() {
        const { clientid, tk, vcode, path, vname, group, flag, p } =
            this.externalParams;

        if (clientid && tk && vcode && path && vname && group && flag) {
            this.loginForm.username = vname;
            this.loginForm.code = `${group}@${vcode}`;
            this.loginForm.password = tk;
            this.fullscreenLoading = true;
            setTimeout(() => {
                this.fullscreenLoading = false;
            }, 2000);
            this.handleLogin(false);
        } else if (clientid && p && path) {
            this.fullscreenLoading = true;
            this.loginForm.username = "employee01";
            this.loginForm.code = path;
            this.loginForm.password = p;
            this.openFullScreen();
            this.handleLogin(false);
        } else {
            // throw Error('缺少登陆必要参数!')
            console.warn("缺少登陆必要参数");
        }
    },
    methods: {
        openFullScreen() {
            // 整页加载
            const loading = this.$loading({
                lock: true,
                text: "Loading",
                spinner: "el-icon-loading",
                background: "rgba(0, 0, 0, 0.7)",
            });
            setTimeout(() => {
                loading.close();
            }, 2000);
        },
        showPwd() {
            this.passwordType =
                this.passwordType === "password" ? "" : "password";
        },
        handleLogin(falg) {
            this.$refs.loginForm.validate((valid) => {
                if (valid) {
                    const { clientid, tk, vcode, path, vname, group, flag, p } =
                        this.externalParams;

                    this.loading = true;
                    this.loginForm.username = this.loginForm.username.trim();
                    this.loginForm.code = this.loginForm.code.trim();

                    /**
                     * @description 登录接口传入参数
                     * @author wuzhou 2023.06.13
                     */
                    if (path == 30014) {
                        this.loginForm.username = "employee01";
                        this.loginForm.code = path;
                        this.loginForm.password = p;

                        this.loginForm.clientId = clientid;
                        this.loginForm.clientType = "WEB";
                        this.loginForm.loginMode = path;
                    } else if (!falg) {
                        this.loginForm.username = vname;
                        this.loginForm.code = `${group}@${vcode}`;
                        this.loginForm.password = tk;

                        this.loginForm.clientId = clientid;
                        this.loginForm.clientType = "WEB";
                        this.loginForm.loginMode = flag;
                    } else {
                        delete this.loginForm.clientId;
                        delete this.loginForm.clientType;
                        delete this.loginForm.loginMode;
                    }
                    this.$store
                        .dispatch("user/login", {
                            ...this.loginForm,
                        })
                        .then(async () => {
                            this.setInfo();
                            this.loading = false;

                            /**
                             * @description 判断path编码，如果不存在则打开首页，存在则依照约定打开相应的页面
                             * @author wuzhou 2023.06.13
                             */
                            if (path)
                                this.redirect = await this.getRouteByPath(path);

                            this.$router.push(
                                {
                                    path: this.redirect || "/",
                                    query: this.otherQuery,
                                },
                                () => {}
                            );
                            sessionStorage.clear();
                            sessionStorage.setItem("LOGIN_STATUS", true);
                            if (location.protocol === "https:") {
                                Cookies.set("ENT_CODE", this.loginForm.code, {
                                    expires: cookiesTime,
                                    sameSite: "none",
                                    secure: true,
                                });
                            } else {
                                Cookies.set("ENT_CODE", this.loginForm.code, {
                                    expires: cookiesTime,
                                });
                            }
                        })
                        .catch(() => {
                            this.loading = false;
                        });
                }
            });
        },
        /**
         * @description 根据 path 编码,获取对应路由
         * @param {String} path - 约定编码 (30010 - 文档管理列表; 30011 - 文档管理详情(需要文档参数); 30012 - 独立的不带菜单栏的文档管理详情(需要文档参数))
         * @author wuzhou 2023.06.13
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
        getOtherQuery(query) {
            return Object.keys(query).reduce((acc, cur) => {
                if (cur !== "redirect") {
                    acc[cur] = query[cur];
                }
                return acc;
            }, {});
        },
        setInfo() {
            if (Cookies.get("LOGIN_CHECKED")) {
                if (this.checked === false) {
                    Cookies.remove("LOGIN_CHECKED");
                }
            } else {
                if (this.checked === true) {
                    const obj = {
                        isChecked: this.checked,
                        code: this.loginForm.code,
                        username: this.loginForm.username,
                    };
                    const data = Crypto.encrypt(obj);
                    if (location.protocol === "https:") {
                        Cookies.set("LOGIN_CHECKED", data, {
                            expires: 7,
                            sameSite: "none",
                            secure: true,
                        });
                    } else {
                        Cookies.set("LOGIN_CHECKED", data, { expires: 7 });
                    }
                }
            }
        },
    },
};
</script>

<style lang="scss">
/* reset element-ui css */
$bg: #293443;
$light_gray: #fff;
$cursor: #333;
$heigth: 100%;

@supports (-webkit-mask: none) and (not (cater-color: $cursor)) {
  .container .el-input input {
    color: $cursor;
  }
}

.container {
  .el-input {
    width: calc(100% - 35px);
    height: $heigth;
    display: inline-block;

    input {
      background: transparent;
      border: 0;
      appearance: none;
      border-radius: 0;
      // color: $light_gray !important;
      color: #999999 !important;
      height: $heigth;
      // caret-color: #999999;

      &:-webkit-autofill {
        // box-shadow: 0 0 0 1000px $bg inset !important;
        box-shadow:0 0 0 1000px #fff inset !important;
        -webkit-text-fill-color: #999999 !important;
      }
    }
  }

  .el-form-item {
    height: 3rem !important;
    border-radius: 4px;
    border: 1px solid #F0F0F0;
    // background: $bg;
    .el-form-item__content {
      height: 3rem !important;
      line-height: 3rem !important;
      display: flex;
      align-items: center;
    }
  }

  .el-checkbox__label {
    font-size: 13px;
  }
}
</style>

<style lang="scss" scoped>
.container {
  display: flex;
  .left {
    width: 50vw;
    height: 100vh;
  }
  .right {
    width: 50vw;
    height: 100vh;
    .r-container {
      width: 530px;
      height: 702px;
      margin: 102px auto 0;
      .r-title {
        margin-top: 190px;
        font-size: 42px;
        font-family: PingFangSC, PingFangSC-Medium;
        font-weight: 500;
        text-align: left;
        color: #444444;
        line-height: 59px;
      }
      .r-icon {
        margin-top: 20px;
        width: 88px;
        height: 6px;
        background: #eff4fb;
      }
      ::v-deep .el-form{
        margin-top: 70px !important;
      }
    }
  }
}
</style>
