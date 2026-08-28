<template>
  <div :style="{ height: boxHeight }">
    <iframe style="height: 100%;width: 100%;" src="gltf/gltf-index.html"  ref="fIframe" @load="sendValueToIframe"></iframe>
  </div>
</template>
<script>
export default{
  name: 'FileAdminGLTFReview',
  data() {
    return {
      url: null,
      boxHeight: null
    }
  },
  mounted(){
        const fixedHig = getComputedStyle(document.getElementsByClassName('fixed-header')[0]).height.split('p')[0];
        this.boxHeight = `calc(100vh - 40px - ${Number(fixedHig)}px)!important`;
    },
  methods: {
    sendValueToIframe(){
      this.$refs['fIframe'].contentWindow.postMessage({url: this.$route.query.item.previewUrl});
    }
  }
}
</script>
<style lang="scss">
</style>