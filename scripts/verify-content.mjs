// 64 卦内容核对脚本：核对 content/hexagrams.source.json 的 fullName/name
// 与 src/utils/hexagram-lines.ts 的六爻线型是否一一对应正确。
// 用法：node scripts/verify-content.mjs
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const source = JSON.parse(
  readFileSync(resolve(root, 'content/hexagrams.source.json'), 'utf8'),
)
const linesFile = readFileSync(
  resolve(root, 'src/utils/hexagram-lines.ts'),
  'utf8',
)

// 自然属性 ↔ 八卦名
const attrToName = {
  '天': '乾', '泽': '兑', '火': '离', '雷': '震',
  '风': '巽', '水': '坎', '山': '艮', '地': '坤',
}
// 八卦名 → 3 爻（自下而上，1 阳 0 阴）
const nameToBits = {
  '乾': '111', '兑': '110', '离': '101', '震': '100',
  '巽': '011', '坎': '010', '艮': '001', '坤': '000',
}

// 解析 fullName：返回 { upName, downName, guaName }
// "X为Y" → 上下同卦，卦名 = X；否则前 2 字为上下卦属性，剩余为卦名
function parseFullName(fullName) {
  if (fullName[1] === '为') {
    return { upName: fullName[0], downName: fullName[0], guaName: fullName[0] }
  }
  return {
    upName: attrToName[fullName[0]],
    downName: attrToName[fullName[1]],
    guaName: fullName.slice(2),
  }
}

// 从 hexagram-lines.ts 解析每条 id 的 lines 与注释 fullName
const linesMap = {}
const re = /^\s*'([01]{6})',\s*\/\/\s*(\d+)\s+(\S+)\s/gm
let m
while ((m = re.exec(linesFile)) !== null) {
  linesMap[Number(m[2])] = { lines: m[1], fullName: m[3] }
}

const problems = []
for (let id = 1; id <= 64; id++) {
  const src = source[String(id)]
  const lin = linesMap[id]
  if (!src) { problems.push(`id ${id}: source.json 缺失`); continue }
  if (!lin) { problems.push(`id ${id}: hexagram-lines.ts 缺失`); continue }

  // ① source.fullName 与 lines 注释里的 fullName 一致
  if (src.fullName !== lin.fullName) {
    problems.push(`id ${id}: fullName 不一致 — source="${src.fullName}" vs lines注释="${lin.fullName}"`)
  }

  // ② source.name 与 fullName 解析出的卦名一致
  const { upName, downName, guaName } = parseFullName(src.fullName)
  if (src.name !== guaName) {
    problems.push(`id ${id}: name 不符 — source.name="${src.name}" vs fullName"${src.fullName}"解析卦名="${guaName}"`)
  }

  // ③ fullName 上下卦 → 期望六爻，与实际 lines 比对
  if (!downName || !upName) {
    problems.push(`id ${id}: fullName"${src.fullName}"属性解析失败`)
  } else {
    const expectBits = nameToBits[downName] + nameToBits[upName]
    if (expectBits !== lin.lines) {
      problems.push(`id ${id}: 爻型不符 — fullName"${src.fullName}"期望${expectBits}(下${downName}+上${upName}) 实际lines="${lin.lines}"`)
    }
  }
}

if (problems.length === 0) {
  console.log('✔ 64 卦全部通过：fullName / name / 六爻线型 一一对应正确')
  console.log('  注：text 卦辞文字内容需人工对照《周易》原文做最终校验')
} else {
  console.log(`✘ 发现 ${problems.length} 处不一致：`)
  problems.forEach(p => console.log('  ' + p))
}
