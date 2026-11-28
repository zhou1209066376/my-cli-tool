/**
 * 地名检索：调用 OpenStreetMap Nominatim 公共地理编码接口。
 * 返回标准化结果列表，便于地图定位与打点。
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'

export async function searchPlaces(query, limit = 8) {
  const q = query.trim()
  if (!q) return []

  const params = new URLSearchParams({
    q,
    format: 'jsonv2',
    addressdetails: '1',
    limit: String(limit),
    'accept-language': 'zh-CN'
  })

  const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: { Accept: 'application/json' }
  })

  if (!res.ok) {
    throw new Error(`地理编码请求失败：${res.status}`)
  }

  const data = await res.json()
  return data.map((item) => ({
    id: item.place_id,
    name: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    type: item.type,
    boundingBox: item.boundingbox ? item.boundingbox.map(Number) : null
  }))
}
