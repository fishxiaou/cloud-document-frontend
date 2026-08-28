import Layout from "@/layout";
import EmptyLayout from "@/components/EmptyLayout";

const userRouter = {
  path: "/purchase",
  name: "Purchase",
  component: Layout,
  meta: {
    title: "采购单",
    icon: "icon_guanli",
    roles: ["poOrder:query:list", "poOrder:change:add-edit", "poOrder:change:delete"],
  },
  children: [
    {
      path: "/purchaseOrder",
      component: EmptyLayout,
      name: "PurchaseOrder",
      meta: {
        roles: ["poOrder:query:list", "poOrder:change:add-edit", "poOrder:change:delete"],
      },
      children: [
        {
          path: "list",
          component: () => import("@/views/purchase/purchaseOrder/list"),
          name: "PurchaseOrderList",
          meta: {
            title: "采购单列表",
            icon: "icon_yonghu",
            roles: ["poOrder:query:list", "poOrder:change:add-edit", "poOrder:change:delete"],
          },
        },
        {
          path: "edit",
          component: () => import("@/views/purchase/purchaseOrder/edit"),
          name: "PurchaseOrderEdit",
          hidden: true,
          meta: {
            title: "采购单新增/编辑",
            roles: ["poOrder:change:add-edit"],
          },
        },
      ],
    }
  ],
};

export default userRouter;
