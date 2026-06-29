<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import HexagramDisplay from '../../components/HexagramDisplay.vue'
import { getHexagram, type Hexagram } from '../../utils/hexagrams'

const TOTAL = 64
const SPIN_INTERVAL = 70 // ms，卦象快速变换的频率

// 中央当前显示的卦 id；初始默认 1（乾为天）
const currentId = ref(1)
const spinning = ref(false)
const resultId = ref<number | null>(null)
let timer: ReturnType<typeof setInterval> | null = null

// 右侧结果（停止后才会有值）
const result = computed<Hexagram | undefined>(() =>
  resultId.value == null ? undefined : getHexagram(resultId.value)
)

// 中央卦象当前对应的卦（spinning 时跟随 currentId 快速切换；停止后与 result 一致）
const currentHex = computed(() => getHexagram(currentId.value))

function randomId(): number {
  return Math.floor(Math.random() * TOTAL) + 1
}

// 取一个与上一次不同的随机 id，让切换视觉上更明显
function nextId(prev: number): number {
  let n = prev
  while (n === prev) n = randomId()
  return n
}

function start() {
  if (spinning.value) return
  spinning.value = true
  resultId.value = null
  timer = setInterval(() => {
    currentId.value = nextId(currentId.value)
  }, SPIN_INTERVAL)
}

function stop() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  spinning.value = false
  // 停止时的当前 id 即卜卦结果
  resultId.value = currentId.value
}

function onToggle() {
  spinning.value ? stop() : start()
}

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<template>
  <view class="stage">
    <view class="phone">
      <!-- 卦象区：上方，含跟随切换的卦名 -->
      <view class="hex-cell">
        <HexagramDisplay :id="currentId" :spinning="spinning" />
        <text class="hex-name" :class="{ spinning }">{{ currentHex?.fullName }}</text>
      </view>

      <!-- 内容面板：中间，可滚动 -->
      <scroll-view class="content-cell" scroll-y>
        <view v-if="result" class="result">
          <view class="result-head">
            <text class="result-symbol">{{ result.symbol }}</text>
            <view class="result-titles">
              <text class="result-fullname">{{ result.fullName }}</text>
              <text class="result-name">第{{ result.id }}卦 · {{ result.name }}</text>
            </view>
          </view>
          <view class="divider" />
          <text class="result-text">{{ result.text }}</text>
        </view>
        <view v-else class="hint">
          <text class="disclaimer">此程序仅供娱乐学习，不构成任何建议</text>
          <text class="hint-text">遇事不决，可问周易</text>
          <text class="hint-text">点击下方「开始」翻一卦</text>
        </view>
      </scroll-view>

      <!-- 按钮区 -->
      <view class="btn-cell">
        <view
          class="action-btn"
          :class="{ stop: spinning }"
          hover-class="btn-hover"
          :hover-stay-time="80"
          @click="onToggle"
        >
          <text class="btn-label">{{ spinning ? '停止' : '开始' }}</text>
        </view>
      </view>

      <!-- 底部广告位预留：日后替换为真实广告组件（如 uni-ad / H5 联盟广告） -->
      <view class="ad-slot">
        <text class="ad-text">我是底部</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
/* 桌面端灰色舞台 + 居中手机比例容器；移动端自动占满 */
.stage {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #d9d2c2;
}

.phone {
  width: 100%;
  max-width: 430px;
  height: 100%;
  max-height: 920px;
  display: flex;
  flex-direction: column;
  background: #faf6ec;
  box-sizing: border-box;
  padding: 24rpx 24rpx calc(env(safe-area-inset-bottom) + 24rpx);
}

/* 卦象区：上方（竖向布局，适配手机） */
.hex-cell {
  flex: 0 0 auto;
  width: 100%;
  height: 440rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f0e8d6;
  border-radius: 16rpx;
  margin-bottom: 18rpx;
}

/* 卦名（spinning 时跟随卦象快速切换，金色） */
.hex-name {
  font-size: 34rpx;
  font-weight: 700;
  color: #2b2b2b;
  margin-top: 18rpx;
  letter-spacing: 2rpx;
}

.hex-name.spinning {
  color: #b8860b;
}

/* 内容面板：中间，可滚动 */
.content-cell {
  flex: 1;
  min-height: 0;
  padding: 20rpx 8rpx;
  box-sizing: border-box;
}

/* 结果内容 */
.result {
  display: flex;
  flex-direction: column;
}

.result-head {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.result-symbol {
  font-size: 88rpx;
  line-height: 1;
  color: #2b2b2b;
  margin-right: 20rpx;
}

.result-titles {
  display: flex;
  flex-direction: column;
}

.result-fullname {
  font-size: 38rpx;
  font-weight: 700;
  color: #2b2b2b;
}

.result-name {
  font-size: 24rpx;
  color: #8a7a5c;
  margin-top: 6rpx;
}

.divider {
  height: 1px;
  background: #d8c9a3;
  margin: 22rpx 0;
}

.result-text {
  font-size: 30rpx;
  line-height: 1.7;
  color: #3f3a30;
}

/* 未卜卦时的提示 */
.hint {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.disclaimer {
  font-size: 22rpx;
  color: #9a8b6c;
  text-align: center;
  line-height: 1.6;
  padding: 14rpx 24rpx;
  background: #f0e8d6;
  border-radius: 8rpx;
  margin-bottom: 32rpx;
}

.hint-text {
  font-size: 28rpx;
  color: #9a8b6c;
  line-height: 1.7;
  text-align: center;
  white-space: pre-line;
}

/* 下方按钮 */
.btn-cell {
  padding-top: 24rpx;
}

.action-btn {
  height: 100rpx;
  border-radius: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #c0392b;
  box-shadow: 0 6rpx 0 #8e2a20;
}

.action-btn.stop {
  background: #2c3e50;
  box-shadow: 0 6rpx 0 #1a2530;
}

.action-btn.btn-hover {
  transform: translateY(4rpx);
  box-shadow: 0 2rpx 0 #8e2a20;
}

.action-btn.stop.btn-hover {
  box-shadow: 0 2rpx 0 #1a2530;
}

.btn-label {
  font-size: 38rpx;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 8rpx;
}

/* 底部广告位预留 */
.ad-slot {
  flex: 0 0 auto;
  height: 120rpx;
  margin-top: 18rpx;
  background: #f0e8d6;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ad-text {
  font-size: 24rpx;
  color: #c9b990;
}
</style>
