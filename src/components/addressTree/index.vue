<template>
    <el-cascader ref="addressTree" :disabled="disabled" v-model="value" :props="props" :options="data" show-all-levels clearable placeholder="请选择省市区" @change="cascaderChange"></el-cascader>
</template>

<script>
import { list } from '@/api/area'

let topLevel = 0;

export default {
  data() {
    return {
      value: [],
      data: [],
      tempRes: [],
      props: {
          lazy: true,
          label: "name",
          value: "id",
          lazyLoad: this.lazyLoad
        }
    }
  },
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    level: {
      type: Number,
      default: 4
    },
    defaultValue: {
      type: Array,
      default: () => {}
    }
  },
  watch: {
    /**
     * @description 父组件传递过来的层级控制,不传默认为4级
     */
    level:{
      handler(newval,oldval) {
        topLevel = newval;
      },
      deep: true,
      immediate: true
    },
    /**
     * @description 数据回显
     */
    defaultValue: {
      async handler(newval,oldval) {
        if(newval && newval.length > 0) {
          let labelTemp = [];
          let valTemp = [];
          newval.forEach(item => {
            labelTemp.push(item.label);
            valTemp.push(item.value);
          });
          
          this.$set(this,'value',JSON.parse(JSON.stringify(valTemp)));

          valTemp.unshift('0');
          valTemp = valTemp.slice(0,valTemp.length - 1);
          
          for(let  i = 0;i < valTemp.length;) {
            let result = await list({pageSize: 200,parentId: valTemp[i]});
            if(result && result.length > 0) {
              this.tempRes = this.tempRes.concat(result);
              i++
            };
          }
          
          this.data = this.toTree(this.tempRes);
          this.$refs['addressTree'].inputValue = labelTemp.join(' / ')
        }
      },
      deep: true
    }
  },
  methods: {
    async lazyLoad(node, resolve) {
      const { level } = node;
      let parentId = 0;
      if(topLevel === level) return resolve();

      if(level > 0) {
        parentId = node.value
      }
      let res = await list({pageSize: 200,parentId});
      resolve(res)
    },
    cascaderChange(e) {
      if(e.length > 0) {
        let temp = [];
        console.log(this.$refs['addressTree'])
        this.$refs['addressTree'].getCheckedNodes()[0].pathLabels.forEach((item,index) => {
          temp.push({
            name: item,
            id: e[index]
          })
        })
        this.$emit('Adschange',temp)
      }
      this.$set(this,'value',e);
    },
    findParent(res, obj) {
      if (Array.isArray(res)) {
        for (let i = 0; i < res.length; i++) {
          const item = res[i];
          if (item.id === obj.parentId) {
            Array.isArray(item['children']) ? item['children'].push(obj) : item['children'] = [obj]
          } else {
            if (item['children'] && item['children'].length) {
              this.findParent(item['children'], obj)
            }
          }
        }
      }
    },  
    toTree(arr) {
      arr = arr.sort((a, b) => a.parentId - b.parentId) // 按照parentId排序
      let res = []

      for (let i = 0; i < arr.length; i++) {
        const obj = arr[i];
        if (obj.parentId == 0) { // 将第一层树插入
          res.push(obj)
        } else {
          this.findParent(res, obj) // 将obj插入到res树中
        }
      }

      return res
    }
  }
}
</script>