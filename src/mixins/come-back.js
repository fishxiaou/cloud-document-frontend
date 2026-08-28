export default {
	computed: {
		visitedViews() {
			return this.$store.state.tagsView.visitedViews
		}
	},
	methods: {
		backToPage(url, data) {
            if (!url) return console.error('路径不能为空');
            const view = this.visitedViews[this.visitedViews.length - 1];
            this.$store.dispatch('tagsView/delView', view).then(() => {
                this.$router.push({
                    path: url,
					query: data || null
                });
            })
		}
	}
}
