<template>
  <div class="index">
    <div class="head_swiper">
      <swiper ref="headSwiper" :options="headSwiperOption" class="swiper">
        <swiper-slide>
          <div class="inner swiper1" />
        </swiper-slide>
        <swiper-slide>
          <div class="inner swiper2" />
        </swiper-slide>
        <swiper-slide>
          <div class="inner swiper3" />
        </swiper-slide>
      </swiper>
      <div class="swiper-button prev" @click="prev" />
      <div class="swiper-button next" @click="next" />
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      headSwiperOption: {
        effect: 'fade',
        fade: {
          crossFade: false
        },
        autoplay: 3000, // 多久切换一张
        speed: 800, // 滑入滑出动画持续时间
        loop: true, // 循环
        autoplayDisableOnInteraction: false, // 用户操作swiper之后，是否禁止autoplay。默认为true：停止。
        // pagination : '.swiper-pagination',      // 显示分页点
        // paginationClickable :true,              // 分页点可点击
        parallax: true
      }
    }
  },
  methods: {
    prev() {
      this.$refs.headSwiper.$swiper.slidePrev()
    },
    next() {
      this.$refs.headSwiper.$swiper.slideNext()
    }
  }
}
</script>

<style lang="scss">
.inner {
  height: 100%;
  background-position: center;
  background-size: cover;
}

@for $i from 0 through 3 {
  .swiper#{$i} {
    background-image: url(http://www.texcel.cn/img/slider/img_demo_wide#{$i}.jpg);
  }
}

.head_swiper .swiper {
  width: 100%;
  height: 100%;
  z-index: 1;
}
.head_swiper {
  position: relative;
  width: 100%;
  height: 640px;
  overflow: hidden;
  min-height: 480px;
  background-color: #111;
}

.swiper-button.next {
  right: 0;
  // background-image: url(../assets/右.png);
}
.swiper-button.prev {
  left: 0;
  // background-image: url(../assets/左.png);
}
.swiper-button {
  cursor: pointer;
  background-size: 44px 44px;
  background-position: center;
  background-repeat: no-repeat;
  position: absolute;
  width: 12%;
  height: 100%;
  top: 0;
  margin-top: 0;
  z-index: 999;
}
</style>
