<template>
    <el-breadcrumb class="app-breadcrumb" separator="/">
        <transition-group name="breadcrumb">
            <el-breadcrumb-item v-for="(item, index) in levelList" :key="item.path">
                <span>{{ item.meta.title }}</span>
            </el-breadcrumb-item>
        </transition-group>
    </el-breadcrumb>
</template>

<script>
import * as pathToRegexp from 'path-to-regexp';

export default {
    data() {
        return {
            levelList: null
        };
    },
    watch: {
        $route(route) {
            // 如果转到重定向页面，请不要更新面包屑
            if (route.path.startsWith('/redirect/')) {
                return;
            }
            this.getBreadcrumb();
        }
    },
    created() {
        this.getBreadcrumb();
    },
    methods: {
        getBreadcrumb() {
            // 仅显示带有meta.title的路由
            let matched = this.$route.matched.filter(item => item.meta && item.meta.title);
            const first = matched[0];

            if (!this.isIndex(first)) {
                matched = [{ path: '/', meta: { title: '图纸外发系统' } }].concat(matched);
            }

            this.levelList = matched.filter(item => item.meta && item.meta.title);
        },
        isIndex(route) {
            const name = route && route.name;
            if (!name) {
                return false;
            }
            return name.trim().toLocaleLowerCase() === '图纸外发系统'.toLocaleLowerCase();
        }
    }
};
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
    display: inline-block;
    font-size: 14px;
    line-height: 50px;
    margin-left: 8px;
    cursor: text;
}
</style>
