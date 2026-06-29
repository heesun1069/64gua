import CryptoJS from 'crypto-js'
import { HEX_KEY, HEX_IV } from './key'

/**
 * 解密 base64 密文 → 明文 UTF-8 字符串。
 * 与 scripts/build-content.mjs 的加密参数严格对应：AES-256-CBC + PKCS7。
 * crypto-js 为纯 JS 实现，H5 / App / 小程序 均可运行。
 */
export function decryptContent(b64: string): string {
  const keyWA = CryptoJS.enc.Hex.parse(HEX_KEY)
  const ivWA = CryptoJS.enc.Hex.parse(HEX_IV)
  const decrypted = CryptoJS.AES.decrypt(b64, keyWA, {
    iv: ivWA,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  return decrypted.toString(CryptoJS.enc.Utf8)
}
