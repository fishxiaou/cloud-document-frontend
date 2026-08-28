/**
 * 打开文档
 * @param {string} url 路径
 * @param {string} name 名称
 */
import { Message } from 'element-ui'
export function openLink(url, name) {
    if (!url) return Message.error('暂无文件查看');
    let downLoadUrl = url + (url.indexOf('?') > -1 ? '&' : '?') + 'c=1' + (name ? ('&n=' + name) : '');
    window.open(downLoadUrl, '_blank');
}
