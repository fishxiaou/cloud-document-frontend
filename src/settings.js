module.exports = {
    title: '图纸外发系统',

    /**
     * @type {boolean} true | false
     * @description 显示tagsView
     */
    tagsView: true,

    /**
     * @type {boolean} true | false
     * @description 固定导航栏
     */
    fixedHeader: true,

    /**
     * @type {number}
     * @description cookies缓存时间
     */
    cookiesTime: new Date(new Date().getTime() + 12 * 60 * 60 * 1000),

    /**
     * @type {number}
     * @description 限制文件上传的名称长度
     */
    limitFileName: 100,

    /**
     * @type {number}
     * @description 限制文件上传的大小
     */
    limitFileSize: 60 * 1024 * 1024,

    /**
     * @type {number}
     * @description 限制图片上传的大小
     */
    limitImageSize: 500 * 1024,
}
