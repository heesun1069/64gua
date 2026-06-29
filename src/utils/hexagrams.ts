import { HEXAGRAMS_ENC } from '../data/hexagrams.enc'
import { decryptContent } from './crypto'

/** 单条卦象（运行时形态：含由 id 推导的 Unicode 卦符）。 */
export interface Hexagram {
  id: number // 1..64
  name: string // 卦名（如：乾）
  fullName: string // 全名（如：乾为天）
  text: string // 卦辞 / 寓意（占位，待后续填充真实内容）
  symbol: string // Unicode 卦符 ䷀..䷿
}

type RawEntry = { name: string; fullName: string; text: string }
type RawMap = Record<string, RawEntry>

let cache: Hexagram[] | null = null

/**
 * 解密并解析全部 64 卦（懒加载，首次调用后常驻内存缓存）。
 * 密文来自 src/data/hexagrams.enc.ts（由 npm run build:content 生成）。
 */
export function loadHexagrams(): Hexagram[] {
  if (cache) return cache
  const raw = JSON.parse(decryptContent(HEXAGRAMS_ENC)) as RawMap
  cache = Object.keys(raw)
    .map((k) => {
      const id = Number(k)
      const r = raw[k]
      return {
        id,
        name: r.name,
        fullName: r.fullName,
        text: r.text,
        // Unicode 卦符从 U+4DC0 起，与 1..64 一一对应；由 id 推导，避免手填出错。
        symbol: String.fromCharCode(0x4dc0 + id - 1),
      }
    })
    .sort((a, b) => a.id - b.id)
  return cache
}

/** 取指定 id（1..64）的卦象；越界返回 undefined。 */
export function getHexagram(id: number): Hexagram | undefined {
  return loadHexagrams().find((h) => h.id === id)
}
