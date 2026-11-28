# my-cli-tool

基于 **Vue 3 + Vite + Leaflet** 的地图查询 Web 应用，附带纯前端本地账号登录 / 注册功能。

## 功能

- **地图查询**
  - 基于 Leaflet 加载 OpenStreetMap 瓦片，地图层级最大 **16 级**
  - 支持按地点名称检索（Nominatim 地理编码），结果在侧栏展示并可点击定位打点
  - 点击地图任意位置查看经纬度
- **登录 / 注册（纯前端原型）**
  - 用户信息保存在浏览器 `localStorage`
  - **首次登录自动注册**：输入新的用户名 + 密码即完成注册并登录
  - 提供独立注册页（校验确认密码、用户名是否已存在）
  - 路由守卫：未登录访问地图页自动跳转登录页

> 注意：当前为纯前端原型，密码仅做简单哈希存储，**不可直接用于生产环境**。

## 技术栈

- Vue 3（Composition API）
- Vue Router 4
- Leaflet 1.9
- Vite 5

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 生产构建
npm run build

# 预览构建产物
npm run preview
```

## 目录结构

```
my-cli-tool/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.js               # 入口
    ├── App.vue
    ├── assets/main.css
    ├── router/index.js       # 路由与登录守卫
    ├── views/
    │   ├── LoginView.vue     # 登录（自动注册）
    │   ├── RegisterView.vue  # 注册
    │   └── MapView.vue       # 地图查询主页
    ├── utils/
    │   ├── storage.js        # 本地账号 / 会话存储
    │   └── geocode.js        # 地名检索（Nominatim）
    └── components/
```

## 配置说明

- 地图最大缩放级别：`src/views/MapView.vue` 中的 `MAX_ZOOM = 16`
- 初始地图中心：同文件中的 `DEFAULT_CENTER`
- 瓦片地址：Leaflet `L.tileLayer`，可按需替换为高德 / 天地图等瓦片服务
