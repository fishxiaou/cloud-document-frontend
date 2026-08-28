<template>
    <div>
        <el-button id="back" style="margin-bottom: 6px;" @click="handleGoTop">返回</el-button>
        <div class="content">
            <!-- <el-button @click="handleReduce">缩小</el-button>
            <el-button @click="handleMagnify">放大</el-button> -->
            <!-- <div class="list" :style="{height: listHeight}">
                <div :class="index === current ? 'active item' : 'item'" v-for="(item,index) in stlFileslist" :key="index" @click="handleFiles(index)">
                    <img class="icon" src="@/assets/file/part.png">{{ item }}.stl
                </div>
            </div> -->
            <el-tree class="tree" :style="{height: listHeight}" ref="tree" node-key="id" :default-expanded-keys="defaultExpandedKeys" highlight-current :data="stlFileslist" @node-click="handleNodeClick"></el-tree>
            <!-- <model-gltf
            ref="modelGltf"
            src="./model/tesla/scene.gltf"
            :lights="lights"
            :backgroundColor="'#9d9d9d'"
            ></model-gltf> -->
            <model-stl
                :key="flag"
                ref="modelObj"
                :src="filePath"
                :backgroundColor="'#9d9d9d'"
            ></model-stl>
        </div>
    </div>
</template>
<script>
    import { ModelGltf, ModelObj, ModelStl } from 'vue-3d-model'
    import { deepClone } from '@/utils/common-utils';
    import comeBack from "@/mixins/come-back";

    export default {
      components: { ModelGltf,ModelObj, ModelStl },
      mixins: [comeBack],
      data() {
        return {
          lights: [//3d模型灯光
            {
              type: 'AmbientLight',
              color: 0xffffff,
              intensity: 4,
            },
            {
              type: 'HemisphereLight',
              position: { x: 0, y: -1, z: 0 },
              skyColor: 0xffffff,
              color: 0xffffff,
              intensity: 2,
            },
            {
              type: 'HemisphereLight',
              position: { x: 0, y: 1, z: 0 },
              skyColor: 0xffffff,
              color: 0xffffff,
              intensity: 2,
            },
            {
                type: 'DirectionalLight',
                position: {x: -1, y: 0, z: 0},
                color: 0xffffff,
                intensity: 1,
            },
            {
                type: 'DirectionalLight',
                position: {x: 1, y: 1, z: 1},
                color: 0xffffff,
                intensity: .8,
            },
            {
                type: 'DirectionalLight',
                position: {x: 0, y: -1, z: 0},
                color: 0xffffff,
                intensity: 2,
            },
            {
                type: 'DirectionalLight',
                position: {x: 0, y: 0, z: 1},
                color: 0xffffff,
                intensity: .8,
            },
            {
                type: 'DirectionalLight',
                position: {x: 1, y: 1, z: -1},
                color: 0xffffff,
                intensity: .8,
            },
            {
                type: 'DirectionalLight',
                position: {x: 0, y: 0, z: 1},
                color: 0xffffff,
                intensity: .8,
            }
            
          ],
          rotationIndx: '',
          newRotation: null,
          oldRotation: null,
          stlFileslist: [],
          listHeight: null,
          flag: 1,
          filePath: './output_stl_files/1.stl',
          current: 0,
          defaultExpandedKeys: [1],
        }
      },
      mounted() {
        fetch('output_stl_files/coordinate.json')
            .then(response => response.json())
            .then(data => {
                let temp = [];
                for(let key in data) {
                    temp.push({
                        id: Number(`1${key}`),
                        label: `${key}.stl`,
                        coordinate: data[key]
                    })
                }
                this.stlFileslist = [
                    {
                        id: 1,
                        label: '成品',
                        children: temp
                    }
                ];
                this.$nextTick(() => {
                    this.$refs['tree'].setCurrentKey(11);
                });
            })
            .catch(error => console.log(error));
        const treeHeight = window
                .getComputedStyle(
                    document.getElementsByClassName("app-main")[0],
                    null
                ).height;
        const buttonHeight = window
                .getComputedStyle(
                    document.getElementById("back"),
                    null
                ).height;
                
        this.listHeight =  `${treeHeight.split('p')[0] - buttonHeight.split('p')[0] - 6}px`;
        // this.stlFileslist = Array.from({length:96}, (_v,k) => k + 1);
        // console.log(this.$refs['modelGltf']);
        // this.rotationIndx = this.$refs['modelGltf'].controls.object.rotation;
      },
      watch: {
        rotationIndx: {
          deep: true,
          handler: function handler(val,oldval) {
            this.newRotation = val;
            this.oldRotation = oldval;
            // debugger
            // if (!this.object) return;
            // this.object.rotation.set(val.x, val.y, val.z);
          }
        },
      },
      // computed: {
      //   rotationIndx() {
      //     return this.$refs['modelGltf'] ? this.$refs['modelGltf'].controls.object.rotation : null
      //   }
      // },
      methods: {
        handleReduce(){
            this.$refs['modelGltf'].controls.object.position.z += 2;
            this.$refs['modelGltf'].controls.update()
            console.log(this.rotationIndx._x);
            console.log(this.rotationIndx._y);
            console.log(this.rotationIndx._z);
        },
        handleMagnify() {
            // this.$refs['modelGltf'].controls.object.position.z -= 50;
            // this.$refs['modelGltf'].controls.update()
            // console.log(this.$refs['modelGltf'].controls);
            // console.log(this.$refs['modelGltf'].controls.object.rotation._onChangeCallback);
            // console.log(enableDamping);
            let temp = [this.newRotation._x, this.newRotation._y, this.newRotation._z];
            let target = Math.max(Math.abs(Number(this.newRotation._x)),Math.abs(Number(this.newRotation._y)),Math.abs(Number(this.newRotation._z)));
           let index = temp.findIndex(el => el === target)
           let position = deepClone(this.$refs['modelGltf'].controls.object.position);
          //  this.$refs['modelGltf'].controls.object.position
          //  this.$refs['modelGltf'].controls.object.position = {...this.$refs['modelGltf'].controls.object.position};
          // console.log(index);
          // console.log(this.newRotation);
          //   if(index == 0) {
          //     position.z -= 50;
          //   }else {
          //     position.z += 50;
          //   }
          //  this.$refs['modelGltf'].controls.object.position.set(position.x, position.y, position.z)
          //   this.$refs['modelGltf'].controls.update()
          let _x = Math.abs(Number(this.newRotation._x))
          let _y = Math.abs(Number(this.newRotation._y))
          let _z = Math.abs(Number(this.newRotation._z))
          console.log(_x);
          console.log(_y);
          console.log(_z);
          // if(_x == 0 || (_x > _y && _x > _z)) {
          //   position.z -= 50;
          // } else {
          //   position.z += 50;
          //   if(_y == 0 || (_y > _x && _y > _z)) {
          //     position.x -= 50;
          //   } else {
          //     position.x += 50;
          //     if(_z == 0 || (_z > _x && _z > _y)) {
          //       position.y -= 50;
          //     } else {
          //       position.y += 50;
          //     }
          //   }
            
          // }
          // if(_x == 0 || (_x > _y && _x > _z)) {
          //   position.z -= 50;
          // } else if(_x !== 0 || (_x < _y && _x < _z)){
          //   position.z += 50;
          // } else if(_y == 0 || (_y > _x && _y > _z)) {
          //   position.z -= 50;
          // } else if(_y !== 0 || (_y < _x && _y < _z)) {
          //   position.z += 50;
          // } else if(_z == 0 || (_z > _x && _z > _y)) {
          //   position.y -= 50;
          // } else if(_z !== 0 || (_z < _x && _z < _y)) {
          //   position.y += 50;
          // } 

          // if(_y == 0 || (_y > _x && _y > _z)) {
          // } else {
          //   position.x += 50;
          // }

          // if(_z == 0 || (_z > _x && _z > _y)) {
          //   position.y -= 50;
          // } else {
          //   position.y += 50;
          // }
            this.$refs['modelGltf'].controls.object.position.z -= 1;


          // this.$refs['modelGltf'].controls.object.position.set(position.x, position.y, position.z)
          this.$refs['modelGltf'].controls.update()
        },
        handleFiles(index) {
            this.current = index;
            this.filePath = './output_stl_files/'+ this.stlFileslist[index] + '.stl';
            ++this.flag;
        },
        handleNodeClick(data) {
            this.filePath = './output_stl_files/'+ data.label;
            ++this.flag;
        },
        handleGoTop() {
            this.backToPage("/gn-doc-bill/demo-gltf/list", { refresh: true });
        }
      }
    }
</script>
<style lang="scss" scoped>
.content{
    display: flex;
}

.list{
    width: 180px;
    display: flex;
    flex-direction: column;
    margin-right: 10px;
    overflow-y: scroll;
    padding: 0 5px;
    
    .item{
        padding: 20px 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #F2F6FC;
        border-radius: 4px;
        margin-bottom: 10px;

        .icon{
            width: 20px;
            height: 20px;
            margin-right: 10px;
        }
    }

    .active{
        border: 1px solid #1296db;
    }
}

.tree{
    overflow-x: scroll;
    width: 180px;
    margin-right: 8px;
}

::v-deep .el-tree-node {
    position: relative;
}

::v-deep .el-tree-node__content{
    position: sticky;
}

::v-deep  .el-tree-node__children{
    height: 100%;
}

::v-deep .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
    background-color: #409EFF;
    color: #fff;
}
</style>