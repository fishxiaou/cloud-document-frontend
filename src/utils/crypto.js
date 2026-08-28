import CryptoJS from 'crypto-js'
import { formatJSON } from '@/utils/common-utils'

const plainKey = 'wyj-portal!cloudbttWp';
const key = CryptoJS.enc.Utf8.parse(plainKey);
const iv = CryptoJS.enc.Utf8.parse('0102030405060708');
class Crypto {
    // 加密
    set(word) {
        const data = typeof word === 'object' ? JSON.stringify(word) : word;
        const srcs = CryptoJS.enc.Utf8.parse(data);
        const encrypted = CryptoJS.AES.encrypt(srcs, key, {
            iv: iv,
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7
        });
        return encrypted.toString();
    }
    // 解密
    get(word) {
        const decrypt = CryptoJS.AES.decrypt(word, key, {
            iv: iv,
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7
        });
        const data = CryptoJS.enc.Utf8.stringify(decrypt).toString();
        return formatJSON(data);
    }
    encrypt(plainText) {
        const data = typeof plainText === 'object' ? JSON.stringify(plainText) : plainText;
        const encrypted = CryptoJS.AES.encrypt(data, plainKey);
        return encrypted.toString();
    }
    decrypt(cipherText) {
        // Decrypt
        const bytes  = CryptoJS.AES.decrypt(cipherText, plainKey);
        const originalText = bytes.toString(CryptoJS.enc.Utf8);
        return formatJSON(originalText);
    }
}

export default new Crypto()
