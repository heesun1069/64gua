<script setup lang="ts">
import { computed } from 'vue'
import { getLines } from '../utils/hexagram-lines'

const props = defineProps<{
  id: number // 1..64
  spinning?: boolean
}>()

// 日后想用位图：把图片放入 src/static/gua-1.png .. gua-64.png，将此处置 true 即可切回图片显示。
const USE_IMAGE = false

const imageSrc = computed(() => `/static/gua-${props.id}.png`)

// 六爻线型，自下而上（数组第 0 项 = 初爻/最下）。'1' 阳、'0' 阴。
const yaoList = computed(() => getLines(props.id).split(''))
</script>

<template>
  <view class="hexagram-display" :class="{ spinning }">
    <image v-if="USE_IMAGE" class="gua-image" :src="imageSrc" mode="aspectFit" />
    <view v-else class="gua-lines">
      <!-- yaoList 自下而上，模板里用 flex-column-reverse 让初爻在最下 -->
      <view
        v-for="(yao, i) in yaoList"
        :key="i"
        class="yao-row"
        :class="yao === '1' ? 'yao-yang' : 'yao-yin'"
      >
        <view v-if="yao === '1'" class="yao-solid" />
        <template v-else>
          <view class="yao-half" />
          <view class="yao-gap" />
          <view class="yao-half" />
        </template>
      </view>
    </view>
  </view>
</template>

<style scoped>
.hexagram-display {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.gua-image {
  width: 360rpx;
  height: 360rpx;
}

/* 六爻容器：自下而上排列 */
.gua-lines {
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  justify-content: center;
  width: 360rpx;
}

.yao-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: 40rpx;
  margin: 10rpx 0;
}

/* 阳爻：一整条实线 */
.yao-solid {
  width: 100%;
  height: 100%;
  background: #2b2b2b;
  border-radius: 6rpx;
}

/* 阴爻：两段实线 + 中间空隙 */
.yao-half {
  flex: 1;
  height: 100%;
  background: #2b2b2b;
  border-radius: 6rpx;
}

.yao-gap {
  width: 48rpx;
  height: 100%;
}

/* 旋转切换中：金色 + 轻微脉动，强化“正在变化”的视觉反馈 */
.gua-lines {
  transition: filter 0.2s ease;
}

.hexagram-display.spinning .yao-solid,
.hexagram-display.spinning .yao-half {
  background: #b8860b;
}

.hexagram-display.spinning .gua-lines {
  animation: hex-pulse 0.6s ease-in-out infinite alternate;
}

@keyframes hex-pulse {
  from {
    transform: scale(1);
    opacity: 0.75;
  }
  to {
    transform: scale(1.06);
    opacity: 1;
  }
}
</style>
