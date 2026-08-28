import Layout from "@/layout";
import EmptyLayout from "@/components/EmptyLayout";

const inquiryRouter = {
  path: "/inquiry",
  name: "Inquiry",
  component: Layout,
  meta: {
    title: "询价单",
    icon: "icon_guanli",
    // roles: ["qoOrder:query:list", "qoOrder:change:add-edit", "qoOrder:change:delete"],
  },
  children: [
    {
      path: "/inquiryOrder",
      component: EmptyLayout,
      name: "InquiryeOrder",
      meta: {
        // roles: ["qoOrder:query:list", "qoOrder:change:add-edit", "qoOrder:change:delete"],
      },
      children: [
        {
          path: "list",
          component: () => import("@/views/inquiry/inquiryOrder/list"),
          name: "InquiryOrderList",
          meta: {
            title: "询价单列表",
            icon: "icon_yonghu",
            // roles: ["qoOrder:query:list", "qoOrder:change:add-edit", "qoOrder:change:delete"],
          },
        },
        // {
        //   path: "edit",
        //   component: () => import("@/views/inquiry/inquiryOrder/edit"),
        //   name: "InquiryOrderEdit",
        //   hidden: true,
        //   meta: {
        //     title: "询价单新增/编辑",
        //     roles: ["qoOrder:change:add-edit"],
        //   },
        // },
      ],
    }
  ],
};

export default inquiryRouter;
