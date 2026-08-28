import Layout from "@/layout";
import EmptyLayout from "@/components/EmptyLayout";

const gnDocBillRouter = {
  path: "/gn-doc-bill",
  name: "GnDocBillMgr",
  component: Layout,
  meta: {
    title: "无订单图纸单据",
    icon: "icon_guanli"
  },
  children: [
    {
      path: "/gn-doc-bill",
      component: EmptyLayout,
      name: "GnDocBill",
      meta: {
        
      },
      children: [
        {
          path: "list",
          component: () => import("@/views/gn-doc-bill/list"),
          name: "GnDocBillList",
          meta: {
            title: "无订单图纸单据",
            icon: "icon_yonghu",
          },
        }
      ],
    }
  ],
};

export default gnDocBillRouter;
