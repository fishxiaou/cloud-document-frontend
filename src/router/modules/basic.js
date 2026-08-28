import Layout from "@/layout";
import EmptyLayout from "@/components/EmptyLayout";

const basicRouter = {
  path: "/basic",
  name: "Basic",
  component: Layout,
  meta: {
    title: "基础数据",
    icon: "ico_data",
    roles: [
      "config:query:list",
      "config:change:add-edit",
      "config:change:delete",
      "dict:query:list",
      "dict:change:add-edit",
      "dict:change:delete",
      "permission:query:list",
      "permission:change:add-edit",
      "permission:change:delete",
      "excelTpl:query:list",
      "excelTpl:change:add-edit",
      "excelTpl:change:delete",
    ],
  },
  children: [
    {
      path: "system",
      name: "System",
      meta: {
        title: "系统设置",
        icon: "pc_home_jichu_xitong",
        roles: [
          "config:query:list",
          "config:change:add-edit",
          "config:change:delete",
          "dict:query:list",
          "dict:change:add-edit",
          "dict:change:delete",
          "permission:query:list",
          "permission:change:add-edit",
          "permission:change:delete",
        ],
      },
      component: EmptyLayout,
      children: [
        {
          path: "config",
          component: () => import("@/views/basic/system/config"),
          name: "Config",
          meta: {
            title: "系统参数配置",
            roles: [
              "config:query:list",
              "config:change:add-edit",
              "config:change:delete",
            ],
          },
        },
        {
          path: "dict",
          component: () => import("@/views/basic/system/dict"),
          name: "Dict",
          meta: {
            title: "数据字典",
            roles: [
              "dict:query:list",
              "dict:change:add-edit",
              "dict:change:delete",
            ],
          },
        },
        {
          path: "permission",
          component: () => import("@/views/basic/system/permission"),
          name: "Permission",
          meta: {
            title: "权限管理",
            roles: [
              "permission:query:list",
              "permission:change:add-edit",
              "permission:change:delete",
            ],
          },
        },
        {
          path: "excel-tpl",
          component: () => import("@/views/basic/system/excel-tpl"),
          name: "ExcelTpl",
          meta: {
            title: "excel模板",
            roles: [
              "excelTpl:query:list",
              "excelTpl:change:add-edit",
              "excelTpl:change:delete",
            ],
          },
        },
      ],
    },
  ],
};

export default basicRouter;
