<template>
    <div id="content">
        <div class="options">
            <el-button class="optionsItem" type="primary" icon="el-icon-files" @click="handleButton">选择文件</el-button>
            <el-button class="optionsItem" type="primary" icon="el-icon-download"
                @click="downloadFontFileDialog = true">字体下载</el-button>
            <el-button class="optionsItem" type="primary" icon="el-icon-files" @click="handleFontButton">字体装载</el-button>
            <!-- <el-select class="optionsItem" v-model="fontValue" placeholder="请选择字体" @change="changeFontOrEncod">
                <el-option v-for="item in fontOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
            </el-select> -->
            <el-select class="optionsItem" v-model="encodValue" placeholder="请选择编码格式" @change="changeFontOrEncod">
                <el-option v-for="item in encodOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
            </el-select>
            <el-image style="width: 30px; height: 30px" :src="require('@/assets/file/icon_expand.png')" fit="fill"
                @click="magnify">
            </el-image>
            <el-image style="width: 30px; height: 30px" :src="require('@/assets/file/icon_reduce.png')" fit="fill"
                @click="reduce">
            </el-image>
            <el-image style="width: 30px; height: 30px" :src="require('@/assets/file/icon_refresh.png')" fit="fill"
                @click="restore">
            </el-image>
            <input type="file" accept=".dxf" id="dxf" name="file" @change="handleClick" style="opacity: 0; width: 0" />
            <input type="file" accept=".json" id="font" name="file" @change="handleFontClick" style="opacity: 0; width: 0" />
        </div>

        <div id="container" ref="container" />

        <!-- 字体文件下载弹窗 -->
        <el-dialog title="字体文件下载" :visible.sync="downloadFontFileDialog" width="30%">
            <el-table :data="tableData" border style="width: 100%">
                <el-table-column prop="font" label="字体"></el-table-column>
                <el-table-column label="操作">
                    <template slot-scope="scope">
                        <el-button @click="handleDownload(scope.row)" type="text" size="small">下载</el-button>
                    </template>
                </el-table-column>
            </el-table>
            <span slot="footer" class="dialog-footer">
                <el-button @click="downloadFontFileDialog = false">取 消</el-button>
                <el-button type="primary" @click="downloadFontFileDialog = false">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

import { DXFViewer } from "@/views/demo-gltf/components/dxfViewer/main";

import request from '@/utils/request'

export default {
    data() {
        return {
            renderer: null,
            camera: null,
            scene: null,
            light: null,
            sphereGeometry: null,
            material: null,
            sphereMesh: null,
            control: null,
            file: null,
            input: "",
            fontValue: "Microsoft YaHei_Regular.json",
            fontOptions: [
                {
                    value: "Microsoft YaHei_Regular.json",
                    label: "微软雅黑",
                },
                {
                    value: "FangSong_Regular.json",
                    label: "仿宋",
                },
                {
                    value: "FZKai-Z03S_Regular.json",
                    label: "方正楷体",
                },
            ],
            encodValue: "utf-8",
            encodOptions: [
                {
                    value: "utf-8",
                    label: "UTF-8",
                },
                {
                    value: "gbk",
                    label: "GBK",
                },
            ],
            downloadFontFileDialog: false,
            tableData: [
                {
                    id: "Microsoft YaHei_Regular.json",
                    font: "微软雅黑",
                    url: 'http://cloud-doc.etwowin.com.cn/fonts/Microsoft YaHei_Regular.json'
                },
                {
                    id: "FangSong_Regular.json",
                    font: "仿宋",
                    url: 'http://cloud-doc.etwowin.com.cn/fonts/FangSong_Regular.json'
                },
                {
                    id: "FZKai-Z03S_Regular.json",
                    font: "方正楷体",
                    url: 'http://cloud-doc.etwowin.com.cn/fonts/FZKai-Z03S_Regular.json'
                },
            ],
            isLocalFile: false,
            localFileUrl: null,
        };
    },
    mounted() {
        this.init();
    },
    methods: {
        handleButton() {
            document.getElementById("dxf").click();
        },
        handleFontButton() {
            document.getElementById("font").click();
        },
        init() {
            const headerH = getComputedStyle(
                document.getElementsByClassName("fixed-header")[0]
            ).height.split("p")[0];
            const sidebarW = getComputedStyle(
                document.getElementsByClassName("sidebar-container ")[0]
            ).width.split("p")[0];

            let sceneH = window.innerHeight - Number(headerH);
            let sceneW = window.innerWidth - Number(sidebarW);

            const content = document.getElementById("content");
            content.style.height = sceneH + "px";
            content.style.width = sceneW - 40 + "px";

            this.renderer = new THREE.WebGLRenderer({ antialias: true });
            this.renderer.setSize(sceneW - 40, sceneH - 40 - 40);
            this.renderer.setClearColor(0x333333);
            document
                .getElementById("container")
                .appendChild(this.renderer.domElement);

            this.camera = new THREE.PerspectiveCamera(
                75,
                (sceneW - 40) / (sceneH - 40 - 40),
                0.01,
                1000
            );

            window.addEventListener("resize", () => {
                const content = document.getElementById("content");
                const headerH = getComputedStyle(
                    document.getElementsByClassName("fixed-header")[0]
                ).height.split("p")[0];
                const sidebarW = getComputedStyle(
                    document.getElementsByClassName("sidebar-container ")[0]
                ).width.split("p")[0];
                content.style.width =
                    window.innerWidth - Number(sidebarW) - 40 + "px";
                content.style.height =
                    window.innerHeight - Number(headerH) - 40 + "px";

                this.renderer.setSize(
                    window.innerWidth - 40,
                    window.innerHeight - 40 - 40
                );
                this.renderer.domElement.style.width =
                    window.innerWidth - Number(sidebarW) - 40 + "px";
                this.renderer.domElement.style.height =
                    window.innerHeight - Number(headerH) - 40 - 40 + "px";
                this.camera.aspect =
                    (window.innerWidth - 40) / (window.innerHeight - 40 - 40);
                this.camera.updateProjectionMatrix();
            });

            this.camera.position.set(0, 0, 5);

            this.scene = new THREE.Scene();

            this.renderer.render(this.scene, this.camera);

            this.control = new OrbitControls(
                this.camera,
                this.renderer.domElement
            );
            // 禁止左键旋转
            this.control.enableRotate = false;
            this.update();
        },
        update() {
            this.renderer.render(this.scene, this.camera);
            requestAnimationFrame(this.update);
        },
        async handleClick(evt) {
            // let font = `/fonts/${this.fontValue}`;
            if(!this.isLocalFile) return this.$message.error('请下载并选择本地字体文件');
            let font = this.localFileUrl;
            let file = this.isFileObject(evt) ? evt : evt.target.files[0];
            this.file = file;
            let dxf = await new DXFViewer().getFromFile(
                file,
                font,
                this.encodValue
            );

            const box = new THREE.Box3().setFromObject(dxf);
            const size = new THREE.Vector3();
            box.getSize(size);
            const center = new THREE.Vector3();
            box.getCenter(center);

            const scaleFactor = 10 / Math.max(size.x, size.y, size.z);
            dxf.position.copy(center.negate());
            this.scene.scale.set(scaleFactor, scaleFactor, scaleFactor);

            this.scene.add(dxf);
        },
        async handleFontClick(e) {
            this.localFileUrl = URL.createObjectURL(e.target.files[0]);
            if(this.isLocalFile){
                this.clearScene();
                this.handleClick(this.file);
            }
            this.isLocalFile = true;
        },
        async changeFontOrEncod() {
            if (this.file) {
                this.clearScene();
                this.handleClick(this.file);
            }
        },
        clearScene() {
            // 清空场景
            const scene = this.scene;
            while (scene.children.length > 0) {
                scene.remove(scene.children[0]);
            }
        },
        isFileObject(obj) {
            // 是否为文件对象
            return obj instanceof File;
        },
        magnify() {
            // 画布放大
            this.camera.scale.set(
                this.camera.scale.x - 0.1,
                this.camera.scale.y - 0.1,
                this.camera.scale.z
            );
        },
        reduce() {
            // 画布缩小
            this.camera.scale.set(
                this.camera.scale.x + 0.1,
                this.camera.scale.y + 0.1,
                this.camera.scale.z
            );
        },
        restore() {
            // 画布还原
            this.camera.scale.set(1, 1, 1);
        },
        handleDownload(row) {
            fetch(row.url,{
                headers: new Headers({
                    'Content-Type': 'application/json'
                }),
            }).then(res => res.blob())
                .then(blob => {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = row.id;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    this.downloadFontFileDialog = false;
                })
        },
    },
};
</script>

<style lang="scss" scoped>
.options {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 0;
    background: #333;

    .optionsItem {
        margin-right: 20px;
    }
}
</style>
