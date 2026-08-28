import { saveAs } from "file-saver";
import JSZip from "jszip";
import { appendUrlQuery } from '@/utils/common-utils'

export default {
  data() {
    return {
      loading: null,
    };
  },
  methods: {
    downloadByBlob(url, name) {
      let image = new Image();
      image.setAttribute("crossOrigin", "anonymous");
      image.src = url;
      image.onload = () => {
        let canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        let ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0, image.width, image.height);
        canvas.toBlob((blob) => {
          let url = URL.createObjectURL(blob);
          this.download(url, name);
          // 用完释放URL对象
          URL.revokeObjectURL(url);
        });
      };
    },
    download(url, name) {
        // const a = document.createElement("a");
        // a.href = appendUrlQuery(url, `c=1&n=${name}`);
        // a.download = name; // 下载后文件名
        // a.style.display = "none";
        // document.body.appendChild(a);
        // a.click(); // 点击下载
        // document.body.removeChild(a); // 下载完成移除元素
        window.open(appendUrlQuery(url, `c=1&n=${name}`))
    },
    downloadCallBack(obj) {
      if (obj.type == "jpg" || obj.type == "png" || obj.type == "jpeg") {
        this.downloadByBlob(obj.url, obj.name);
      } else {
        this.download(obj.url, obj.name)
      }
    },
    /**
     * @description 批量文件压缩为 zip 并下载
     * @param {arr} Array 文件数组
     * @author wz 2023/08/25
     */
    downloadAll(arr) {
      this.loading = this.$loading({
        lock: true,
        text: "图纸打包下载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)",
      });
      const zip = new JSZip();
      const cache = {};
      const promises = [];
      arr.forEach(async(item) => {
        const promise = this.getFileArrayBuffer(item.fileUrl).then((data) => {
          // 下载文件, 并存成ArrayBuffer对象
          zip.file(item.fileName, data, { binary: true }); // 逐个添加文件
          cache[item.fileName] = data;
        });
        promises.push(promise);
      });
      Promise.all(promises).then(() => {
        zip.generateAsync({ type: "blob" }).then((content) => {
          saveAs(content, "图纸打包下载.zip"); // 利用file-saver保存文件
          setTimeout(() => {
            this.loading.close();
          },1000)
        });
      });
    },
    getFileArrayBuffer(url) {
      return new Promise((resolve, reject) => {
        //通过请求获取文件blob格式
        let xmlhttp = new XMLHttpRequest();
        xmlhttp.open("GET", url, true);
        xmlhttp.responseType = "blob";
        xmlhttp.onload = function () {
          if (xmlhttp.status == 200) {
            resolve(xmlhttp.response);
          } else {
            reject(xmlhttp.response);
          }
        };
        xmlhttp.send();
      });
    },
  },
};
