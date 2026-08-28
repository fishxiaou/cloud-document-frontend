<template>
  <div class="tinymce-editor">
    <editor
      v-model="myValue"
      ref="editor"
      :init="init"
      :disabled="disabled"
      @onClick="onClick"
    >
    </editor>
  </div>
</template>
<script>
import tinymce from "tinymce/tinymce";
import Editor from "@tinymce/tinymce-vue";
import "tinymce/themes/silver";
// import "tinymce/plugins/code";

// 编辑器插件plugins
// 更多插件参考：https://www.tiny.cloud/docs/plugins/
import 'tinymce/plugins/image'// 插入上传图片插件
import 'tinymce/plugins/media'// 插入视频插件
import 'tinymce/plugins/table'// 插入表格插件
// 更多插件参考：https://www.tiny.cloud/docs/plugins/
import 'tinymce/plugins/lists'// 列表插件
import 'tinymce/plugins/wordcount'// 字数统计插件
import "tinymce/plugins/image";  //引入图片插件
import "tinymce/plugins/link";   //引入超链接插件
import "tinymce/plugins/code";   //引入代码插件
import "tinymce/plugins/table";  //引入表格插件
import "tinymce/plugins/lists";
import "tinymce/plugins/wordcount";
import "tinymce/icons/default"; // 图标 -解决测试环境找不icon问题
import Cookies from 'js-cookie';


export default {
  // name: "editorIndex",
  components: {
    Editor,
  },
  data() {
    return {
      Id: "date" + Date.now(),
      init: {
        language_url: "/pc/tinymce/langs/zh_CN.js",
        selector: "#tinymce", //tinymce的id
        language: "zh_CN", //语言类型,汉化
        skin_url: "/pc/tinymce/skins/ui/oxide",
        height: 500, //编辑器高度
        branding: false, // 隐藏品牌，隐藏状态栏中显示的“ Powered by Tiny ”链接,
        plugins: 'lists image media table wordcount link',// 需要用到的功能插件，如链接，列表等等
        // 工具栏 toolbar，根据需要写对应的工具名称，顺序及分割线等等
        toolbar: "bold italic underline strikethrough | fontsizeselect fontselect | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist | outdent indent blockquote | undo redo | link unlink code | removeformat",
        images_upload_handler: function (blobInfo, succFun, failFun) {
          var xhr, formData;
          var file = blobInfo.blob(); //转化为易于理解的file对象
          xhr = new XMLHttpRequest();
          xhr.withCredentials = false;
          xhr.open("POST", process.env.VUE_APP_FILE_API + Cookies.get('ENT_CODE'));
          xhr.onload = function () {
            var json;
            if (xhr.status != 200) {
              success("HTTP Error: " + xhr.status);
              return;
            }
            json = JSON.parse(xhr.responseText);
            if (!json || typeof json.location != "string") {
              succFun(json.data.url);
              return;
            }
            succFun(json.location);
          };
          formData = new FormData();
          formData.append("file", file, file.name); //此处与源文档不一样
          xhr.send(formData);
        },
        file_picker_callback: function (callback, value, meta) {
          //文件分类
          var filetype =
            ".pdf, .txt, .zip, .rar, .7z, .doc, .docx, .xls, .xlsx, .ppt, .pptx, .mp3, .mp4";
          //后端接收上传文件的地址
          var upurl = process.env.VUE_APP_FILE_API + Cookies.get('ENT_CODE');
          //为不同插件指定文件类型及后端地址
          switch (meta.filetype) {
            case "image":
              filetype = ".jpg, .jpeg, .png, .gif";
              upurl = "upimg.php";
              break;
            case "media":
              filetype = ".mp3, .mp4";
              upurl = "upfile.php";
              break;
            case "file":
            default:
          }
          //模拟出一个input用于添加本地文件
          var input = document.createElement("input");
          input.setAttribute("type", "file");
          input.setAttribute("accept", filetype);
          input.click();
          input.onchange = function () {
            var file = this.files[0];

            var xhr, formData;
            console.log(file.name);
            xhr = new XMLHttpRequest();
            xhr.withCredentials = false;
            xhr.open("POST", upurl);
            xhr.onload = function () {
              var json;
              if (xhr.status != 200) {
                failure("HTTP Error: " + xhr.status);
                return;
              }
              json = JSON.parse(xhr.responseText);
              // if (!json || typeof json.location != "string") {
              //   failure("Invalid JSON: " + xhr.responseText);
              //   return;
              // }
              callback(json.data.url,{ title: json.data.name, text: json.data.name});
            };
            formData = new FormData();
            formData.append("file", file, file.name);
            xhr.send(formData);

            //下方被注释掉的是官方的一个例子
            //放到下面给大家参考

            /*var reader = new FileReader();
            reader.onload = function () {
                // Note: Now we need to register the blob in TinyMCEs image blob
                // registry. In the next release this part hopefully won't be
                // necessary, as we are looking to handle it internally.
                var id = 'blobid' + (new Date()).getTime();
                var blobCache =  tinymce.activeEditor.editorUpload.blobCache;
                var base64 = reader.result.split(',')[1];
                var blobInfo = blobCache.create(id, file, base64);
                blobCache.add(blobInfo);

                // call the callback and populate the Title field with the file name
                callback(blobInfo.blobUri(), { title: file.name });
            };
            reader.readAsDataURL(file);*/
          };
        },
      },
      // 此处为图片上传处理函数，这个直接用了base64的图片形式上传图片，
      // 如需ajax上传可参考https://www.tiny.cloud/docs/configure/file-image-upload/#images_upload_handler
      /* images_upload_handler: (blobInfo, success, failure) => {
         const img = 'data:image/jpeg;base64,' + blobInfo.base64()
         success(img)
       }*/
      myValue: this.value,
    };
  },
  props: {
    value: {
      type: String,
      default: "",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    height: {
      type: Number,
      default: 300,
    },
    /* plugins: {
       type: [String, Array],
       default: 'lists image media table wordcount'
     },*/
    toolbar: {
      type: [String, Array],
      //default: 'undo redo |  formatselect | bold italic forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | lists image media table | removeformat'
      default:
        "undo redo |  formatselect | bold italic forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat",
    },
  },
  mounted() {
    tinymce.init({});
  },

  methods: {
    // 添加相关的事件，可用的事件参照文档=> https://github.com/tinymce/tinymce-vue => All available events
    // 需要什么事件可以自己增加
    onClick(e) {
      this.$emit("onClick", e, tinymce);
    },
    // 可以添加一些自己的自定义事件，如清空内容
    clear() {
      this.myValue = "";
    },
  },
  watch: {
    value(newValue) {
      this.myValue = newValue;
      tinymce.init({});
    },
    myValue(newValue) {
      this.$emit("input", newValue);
    },
  },
};
</script>


<style scoped>
</style>


