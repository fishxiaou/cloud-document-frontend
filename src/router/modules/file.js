import Layout from "@/layout";
import EmptyLayout from "@/components/EmptyLayout";

const fileRouter = {
  path: "/file",
  name: "File",
  component: Layout,
  meta: {
    title: "图文档管理",
    icon: "icon_guanli",
  },
  hidden: true,
  children: [
    {
      path: "fileAdmin",
      component: EmptyLayout,
      name: "FileAdmin",
      meta: {
      },
      children: [
        {
          path: "list",
          component: () => import("@/views/basic/file/fileList/index"),
          name: "FileAdminList",
          meta: {
            title: "图文档管理",
            icon: "icon_yonghu",
            roles: ["document:query:list"],
          },
        },
        {
          path: "edit",
          component: () => import("@/views/basic/file/fileEdit/index"),
          name: "FileAdminEdit",
          hidden: true,
          meta: {
            title: "图文档打开",
          },
        },
        {
          path: "dxfReview",
          component: () => import("@/views/three-js/dxf-preview/index"),
          name: "FileAdminDXFReview",
          hidden: true,
          meta: {
            title: "文件预览",
          },
        },
        {
          path: "gltfReview",
          component: () => import("@/views/three-js/gltf-preview/index"),
          name: "FileAdminGLTFReview",
          hidden: true,
          meta: {
            title: "gltf预览",
          },
        },
        {
          path: 'XXfile',
          name: 'XXFileList2',
          component: () => import("@/views/basic/XXfile/index"),
          hidden: true,
          meta: {
            title: "单据信息",
            noCache: true
          }
        },
      ],
    }
  ],
};


export default fileRouter;
