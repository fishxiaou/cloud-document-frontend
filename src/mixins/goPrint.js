export default {
	methods: {
		goPrintPage({url = '', data = {}} = {}) {
			if (!url) return this.$message.warning('暂无跳转链接')
			const routeUrl = this.$router.resolve({
				path: url,
				query: {
					data: encodeURIComponent(JSON.stringify(data))
				}
			});
			window.open(routeUrl .href, '_blank');
		}
	}
}