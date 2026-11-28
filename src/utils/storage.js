/**
 * 本地存储工具：账号信息保存在 localStorage。
 * 说明：这是纯前端原型方案，密码仅做简单哈希，不应用于生产环境。
 */

const USERS_KEY = 'map_app_users'
const SESSION_KEY = 'map_app_session'

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {}
  } catch {
    return {}
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

/** 轻量哈希（非加密用途，仅避免明文直接展示） */
function simpleHash(str) {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i)
    hash |= 0
  }
  return 'h' + (hash >>> 0).toString(36)
}

export const authStore = {
  /**
   * 登录；账号不存在时自动注册（首次登录自动注册）。
   * @returns {{ok: boolean, message: string, username?: string, token?: string}}
   */
  login(username, password) {
    if (!username || !password) {
      return { ok: false, message: '用户名和密码不能为空' }
    }
    const users = readUsers()
    const existing = users[username]

    if (existing) {
      if (existing.password !== simpleHash(password)) {
        return { ok: false, message: '密码错误' }
      }
    } else {
      // 首次登录自动注册
      users[username] = {
        username,
        password: simpleHash(password),
        createdAt: Date.now()
      }
      writeUsers(users)
    }

    const token = btoa(`${username}:${Date.now()}`)
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token, username, loginAt: Date.now() }))
    return { ok: true, message: existing ? '登录成功' : '注册成功，已自动登录', username, token }
  },

  /** 主动注册：要求确认密码，已存在则报错 */
  register(username, password, confirmPassword) {
    if (!username || !password) {
      return { ok: false, message: '用户名和密码不能为空' }
    }
    if (password.length < 6) {
      return { ok: false, message: '密码长度至少 6 位' }
    }
    if (password !== confirmPassword) {
      return { ok: false, message: '两次输入的密码不一致' }
    }
    const users = readUsers()
    if (users[username]) {
      return { ok: false, message: '该用户名已被注册' }
    }
    users[username] = {
      username,
      password: simpleHash(password),
      createdAt: Date.now()
    }
    writeUsers(users)
    return { ok: true, message: '注册成功，请登录' }
  },

  logout() {
    localStorage.removeItem(SESSION_KEY)
  },

  getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null
    } catch {
      return null
    }
  },

  isLoggedIn() {
    return !!this.getSession()
  }
}
