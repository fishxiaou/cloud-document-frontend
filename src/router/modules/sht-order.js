import Layout from "@/layout";
import EmptyLayout from "@/components/EmptyLayout";
import router from "..";

const shtOrderRouter = {
  path: "/sht-order",
  name: "ShtOrder",
  component: Layout,
  meta: {
    title: "其他单据",
    icon: "icon_guanli",
  },
  children: [
    {
      path: "wlcrsqd-list",
      component: () => import("@/views/sht-order/list-1004"),
      name: "WlcrsqdOrderList",
      meta: {
        title: "物料承认申请单",
        icon: "icon_yonghu",
        
      },
    },
    {
      path: "dcyclsqd-list",
      component: () => import("@/views/sht-order/list-1005"),
      name: "DcyclsqdOrderList",
      meta: {
        title: "物料确认申请单",
        icon: "icon_yonghu",
        
      },
    },
    {
      path: "xsxlsqd-list",
      component: () => import("@/views/sht-order/list-1008"),
      name: "XsxlsqdOrderList",
      meta: {
        title: "限时限量申请单",
        icon: "icon_yonghu",
        
      },
    },
    {
      path: "sample-apply-list",
      component: () => import("@/views/sample-apply-order/list"),
      name: "SampleApplyOrderList",
      meta: {
        title: "样品申请单",
        icon: "icon_yonghu",
        
      },
    },
    {
      path: "doc-change-list",
      component: () => import("@/views/doc-change/list"),
      name: "DocChangeList",
      meta: {
        title: "图纸变更",
        icon: "icon_yonghu",
        
      },
    },
    {
      path: "bom-doc-view",
      component: () => import("@/views/bom-doc-view/list"),
      name: "BomDocView",
      meta: {
        title: "BOM图纸查看",
        icon: "icon_yonghu",
        
      },
    },
    {
      path: "gn-doc-list",
      component: () => import("@/views/gn-doc-bill/list"),
      name: "GnDocBillList2",
      meta: {
        title: "无订单图纸单据",
        icon: "icon_yonghu",
      },
    }
  ],
};

export default shtOrderRouter;
