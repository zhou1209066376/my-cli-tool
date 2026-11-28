<template>
  <div class="map-page">
    <!-- 顶部工具栏 -->
    <header class="toolbar">
      <div class="brand">🗺️ 地图查询系统</div>

      <div class="search-box">
        <input
          v-model="keyword"
          type="text"
          placeholder="输入地点名称搜索，如：北京天安门"
          @keyup.enter="onSearch"
        />
        <button class="primary-btn" @click="onSearch">搜索</button>
      </div>

      <div class="user-area">
        <span class="username">{{ session?.username }}</span>
        <button class="ghost-btn" @click="onLogout">退出登录</button>
      </div>
    </header>

    <!-- 搜索结果侧栏 -->
    <aside class="side-panel">
      <h3>查询结果（{{ results.length }}）</h3>
      <p v-if="loading" class="hint">正在检索…</p>
      <p v-else-if="error" class="error">{{ error }}</p>
      <p v-else-if="!results.length" class="hint">在地图上点击任意位置可查看坐标，或在上方搜索地点。</p>

      <ul>
        <li
          v-for="item in results"
          :key="item.id"
          :class="{ active: activeId === item.id }"
          @click="focusPlace(item)"
        >
          <div class="place-name">{{ item.name }}</div>
          <div class="place-meta">{{ item.type }} · {{ item.lat.toFixed(5) }}, {{ item.lng.toFixed(5) }}</div>
        </li>
      </ul>
    </aside>

    <!-- 地图容器：最大缩放 16 级 -->
    <div ref="mapContainer" class="map-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import L from 'leaflet'
import { authStore } from '@/utils/storage'
import { searchPlaces } from '@/utils/geocode'

const router = useRouter()

const mapContainer = ref(null)
let map = null
let markerLayer = null

const session = authStore.getSession()
const keyword = ref('')
const results = ref([])
const loading = ref(false)
const error = ref('')
const activeId = ref(null)

const DEFAULT_CENTER = [30.9268, 113.9268] // 以孝感附近为初始中心
const MAX_ZOOM = 16 // 地图层级最大 16 级

function initMap() {
  map = L.map(mapContainer.value, {
    center: DEFAULT_CENTER,
    zoom: 12,
    minZoom: 3,
    maxZoom: MAX_ZOOM,
    zoomControl: true
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: MAX_ZOOM,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map)

  markerLayer = L.layerGroup().addTo(map)

  // 点击地图查询坐标信息
  map.on('click', (e) => {
    const { lat, lng } = e.latlng
    L.popup()
      .setLatLng(e.latlng)
      .setContent(`<b>选中位置</b><br>纬度：${lat.toFixed(6)}<br>经度：${lng.toFixed(6)}`)
      .openOn(map)
  })

  // 确保容器尺寸就绪后重绘
  nextTick(() => map.invalidateSize())
}

async function onSearch() {
  const q = keyword.value
  if (!q.trim()) return
  loading.value = true
  error.value = ''
  results.value = []
  activeId.value = null
  markerLayer.clearLayers()

  try {
    const list = await searchPlaces(q)
    results.value = list
    if (!list.length) {
      error.value = '未找到相关地点'
    } else {
      list.forEach((item) => addMarker(item))
      focusPlace(list[0])
    }
  } catch (e) {
    error.value = e.message || '检索失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function addMarker(item) {
  const marker = L.marker([item.lat, item.lng]).addTo(markerLayer)
  marker.bindPopup(
    `<b>${item.name}</b><br>纬度：${item.lat.toFixed(6)}<br>经度：${item.lng.toFixed(6)}`
  )
  marker.on('click', () => {
    activeId.value = item.id
  })
  item._marker = marker
}

function focusPlace(item) {
  activeId.value = item.id
  const zoom = Math.min(14, MAX_ZOOM)
  map.setView([item.lat, item.lng], zoom)
  item._marker?.openPopup()
}

function onLogout() {
  authStore.logout()
  router.push({ name: 'Login' })
}

onMounted(initMap)

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<style scoped>
.map-page {
  position: relative;
  height: 100%;
  width: 100%;
}

.toolbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 16px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.brand {
  font-weight: 700;
  font-size: 15px;
  white-space: nowrap;
}

.search-box {
  flex: 1;
  display: flex;
  gap: 8px;
  max-width: 520px;
}

.search-box input {
  flex: 1;
  padding: 9px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.search-box input:focus {
  border-color: #2563eb;
}

.primary-btn {
  padding: 9px 18px;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
}

.primary-btn:hover {
  background: #1d4ed8;
}

.user-area {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

.username {
  font-size: 14px;
  color: #374151;
}

.ghost-btn {
  padding: 8px 14px;
  background: transparent;
  color: #2563eb;
  border: 1px solid #2563eb;
  border-radius: 8px;
  font-size: 13px;
}

.ghost-btn:hover {
  background: #eff6ff;
}

.side-panel {
  position: absolute;
  top: 64px;
  left: 16px;
  bottom: 16px;
  z-index: 900;
  width: 300px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  padding: 16px;
  overflow-y: auto;
}

.side-panel h3 {
  font-size: 15px;
  margin-bottom: 12px;
}

.hint,
.error {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
}

.error {
  color: #dc2626;
}

.side-panel ul {
  list-style: none;
  margin-top: 12px;
}

.side-panel li {
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 8px;
  border: 1px solid #f3f4f6;
}

.side-panel li.active,
.side-panel li:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
}

.place-name {
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 4px;
}

.place-meta {
  font-size: 12px;
  color: #6b7280;
}

.map-container {
  position: absolute;
  inset: 0;
}

@media (max-width: 768px) {
  .side-panel {
    width: calc(100% - 32px);
    height: 38%;
  }

  .brand {
    display: none;
  }
}
</style>
