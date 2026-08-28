<template>
    <div id="content">
        <div class="options">
             <el-button class="optionsItem" type="primary" icon="el-icon-files" @click="handleButton">选择文件</el-button>
            <el-button class="optionsItem" type="primary" icon="el-icon-files" @click="handleFontButton">字体装载</el-button>
            <el-select class="optionsItem" disabled v-model="fontValue" placeholder="请选择字体" @change="changeFontOrEncod">
                <el-option v-for="item in fontOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
            </el-select>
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
            <el-button class="optionsItem" style="position: absolute; right:140px;" type="primary" icon="el-icon-download" @click="printCanvas">打印</el-button>
            <el-button class="optionsItem" style="position: absolute;right: 30px;" type="primary" icon="el-icon-download" @click="downloadFontFileDialog = true">字体下载</el-button>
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
import fileDownload from '@/mixins/fileDownload';

import printJS from 'print-js'
import html2Canvas from 'html2canvas'

export default {
    mixins: [fileDownload],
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
            fontValue: "",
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
                    url: '/fonts/Microsoft YaHei_Regular.json'
                },
                {
                    id: "FangSong_Regular.json",
                    font: "仿宋",
                    url: '/fonts/FangSong_Regular.json'
                },
                {
                    id: "FZKai-Z03S_Regular.json",
                    font: "方正楷体",
                    url: '/fonts/FZKai-Z03S_Regular.json'
                },
            ],
            isLocalFile: false,
            localFileUrl: null,
            fileType: 'file',  // 区分是调用 getFromFile / getFromPath  
            tempscaleFactor: null,
            canvasUrl: null,
            wmConfig: {
              font: "microsoft yahei", //字体
              textArray: ["志高", "zhigaogw"], //水印文本内容，允许数组最大长度3 即：3行水印
              density: 4, //密度 建议取值范围1-5   值越大，水印越多，可能会导致水印重叠等问题，请慎重！！！
            },
        };
    },
    mounted() {
        this.init();
        
        if(this.$route.query.item) {
            console.log(this.$route.query.item);
            if(!this.$route.query.item.url || this.$route.query.item.url == '') return this.$message.error('文件不存在');
            this.fileType = "path";
            let blob = this.getFileArrayBuffer(this.$route.query.item.url);
            this.file = new File([blob],this.$route.query.item.name);
            this.isLocalFile = true;
            console.log(this.$store.state.app,'app');
            this.localFileUrl = this.$store.state.app.dxfFilePath;
            this.fontValue = this.$store.state.app.dxfFileName;
            this.handleClick(this.file);
        }
    },
    methods: {
        handleButton() {
            this.fileType = "file";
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

            this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer:true });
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
            if(!this.localFileUrl) return this.$message.error('请装载字体文件');

            let font = this.localFileUrl;
            let file = this.isFileObject(evt) ? evt : evt.target.files[0];
            this.file = file;
            if(this.fileType == 'path') {
                let dxf = await new DXFViewer().getFromPath(
                    this.$route.query.item.url,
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
            } else {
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
                this.tempscaleFactor = scaleFactor
                dxf.position.copy(center.negate());
                this.scene.scale.set(scaleFactor, scaleFactor, scaleFactor);

                this.scene.add(dxf);
            }
        },
        async handleFontClick(e) {
            this.localFileUrl = URL.createObjectURL(e.target.files[0]);
            this.$store.dispatch("app/toggleDXFFILEPATH", this.localFileUrl);
            this.$store.dispatch("app/toggleDXFFILENAME", e.target.files[0].name);
            if(this.isLocalFile){
                this.fontValue = e.target.files[0].name;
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
       printCanvas() {
          const target = document.getElementById('container');

          html2Canvas(target).then(async(canvas) => {
            const URL = canvas.toDataURL('image/png');
            // 图片水印
            let resultBase64 = await this.fillImgToImg(URL,"https://img2.baidu.com/it/u=2243573419,589412055&fm=253&app=138&size=w931&n=0&f=JPEG&fmt=auto?sec=1684861200&t=7bf0a17ca21ae8ec8aa77b0f98cb4c7e")
            // 文字水印
            // let resultBase64 = await this.base64AddWaterMaker(URL, this.wmConfig);
            printJS({
                printable: resultBase64,
                type: 'image',
                style: `@page {size: auto;margin: 0;}`// 去掉页眉页脚
              })
          });
      },
      //给base64图片添加文字水印
      base64AddWaterMaker(base64Img, wmConfig) {
        if (wmConfig.textArray.length === 0) {
          console.error("****没有水印内容*****");
          return base64Img;
        }

        return new Promise((resolve, reject) => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const img = new Image();
          let resultBase64 = null;
          img.onload = async ()=> {
            canvas.width = img.width;
            canvas.height = img.height;
            console.log(img.width,img.height);
            //canvas绘制图片，0 0  为左上角坐标原点
            ctx.drawImage(img, 0, 0);
            //写入水印
            this.drawWaterMark(ctx, img.width, img.height, this.wmConfig);
            resultBase64 = canvas.toDataURL("image/png");
            console.log(resultBase64);
            if (!resultBase64) {
              reject();
            } else {
              resolve(resultBase64);
            }
          };
          img.src = base64Img;
        });
      },
      //画布添加水印
      drawWaterMark(ctx, imgWidth, imgHeight, wmConfig) {
        let fontSize;
        if (imgWidth >= 3456) {
          fontSize = 50;
        } else if (imgWidth >= 2700) {
          fontSize = 30;
        } else if (imgWidth >= 2000) {
          fontSize = 26;
        } else if (imgWidth >= 1436) {
          fontSize = 20;
        } else if (imgWidth >= 800) {
          fontSize = 12;
        } else if (imgWidth >= 500) {
          fontSize = 10;
        } else {
          fontSize = 8;
        }
        console.log(imgWidth, imgHeight, fontSize);
        ctx.font = `${fontSize}px ${wmConfig.font}`;
        ctx.lineWidth = 1;
        ctx.fillStyle = "rgba(255,255,255,1)";  //根据页面的背景色来设置水印颜色
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        //文字坐标
        const maxPx = Math.max(imgWidth, imgHeight);
        const stepPx = Math.floor(maxPx / wmConfig.density);
        let arrayX = [0]; //初始水印位置 canvas坐标 0 0 点
        while (arrayX[arrayX.length - 1] < maxPx / 2) {
          arrayX.push(arrayX[arrayX.length - 1] + stepPx);
        }
        arrayX.push(
            ...arrayX.slice(1, arrayX.length).map((el) => {
              return -el;
            })
        );

        console.log(arrayX);

        for (let i = 0; i < arrayX.length; i++) {
          for (let j = 0; j < arrayX.length; j++) {
            ctx.save();
            ctx.translate(imgWidth / 2, imgHeight / 2); ///画布旋转原点 移到 图片中心
            ctx.rotate(-Math.PI / 5);
            if (wmConfig.textArray.length > 3) {
              wmConfig.textArray = wmConfig.textArray.slice(0, 3);
            }
            wmConfig.textArray.forEach((el, index) => {
              let offsetY = fontSize * index + 2;
              // 文本水印
              ctx.fillText(el, arrayX[i], arrayX[j] + offsetY);
            });
            ctx.restore();
          }
        }
      },
      /**
       *为base64位图片添加图片水印
       */
      fillImgToImg(base64,waterMark){
        const img = new Image();
        img.src = base64;
        img.setAttribute("crossOrigin", "Anonymous");
        return new Promise((resolve, reject) => {
          img.onload = async () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const waterMarkSrc = await this.getImgBase64(waterMark, 100);
            const waterMarkImg = new Image();
            waterMarkImg.src = waterMarkSrc;
            waterMarkImg.setAttribute("crossOrigin", "Anonymous");
            waterMarkImg.onload = () => {
              ctx.drawImage(
                  waterMarkImg,
                  canvas.width - 150,
                  canvas.height / 20,
                  waterMarkImg.width,
                  waterMarkImg.height
              );
              resolve(canvas.toDataURL("image/jpeg"));
            };
          };
        });
      },
      /**
       *将图片转换为base64
       */
      async getImgBase64(url,width=50){
        const img = new Image();
        img.src = url;
        img.setAttribute("crossOrigin", "Anonymous");
        return new Promise((resolve, reject) => {
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = width;
            canvas.height = (img.height * width) / img.width;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg"));
          };
        });
      }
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
