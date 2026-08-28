<template>
	<div class="fileEdit">
		<div style="width: 100vw;height: 100vh;" id="placeholder"></div>
	</div>
</template>

<script>
	import {
		Loading
	} from 'element-ui';
	import Cookies from 'js-cookie'

	export default {
		name: 'FileAdminEdit',
		data() {
			return {
				fileObj: {},
				name: null,
				docEditor: null,
				userInfo: {},
				relativePath: '',
			}
		},
        created(){
			this.userInfo = Cookies.get('USER_INFO') ? JSON.parse(Cookies.get('USER_INFO')) : {};
			this.fileObj = this.$route.query.item;
			const arr = this.fileObj.url.split('/');
			this.relativePath = arr[arr.length - 1];
			this.fileObj.type =  this.fileObj.suffix;
			if (this.name == null) {
				this.name = this.fileObj.name
				this.getSrc();

			} else if (this.name != this.fileObj.name) {
				this.docEditor.destroyEditor();
				this.name = this.fileObj.name
				this.getSrc();
			}
        },
		activated() {
			this.userInfo = JSON.parse(Cookies.get('USER_INFO'));
			this.fileObj = this.$route.query.item;
			const arr = this.fileObj.url.split('/');
			this.relativePath = arr[arr.length - 1];
			this.fileObj.type =  this.fileObj.suffix;
			if (this.name == null) {
				this.name = this.fileObj.name
				this.getSrc();

			} else if (this.name != this.fileObj.name) {
				this.docEditor.destroyEditor();
				this.name = this.fileObj.name
				this.getSrc();
			}
		},
		methods: {
			getSrc() {
				var loading = Loading.service({
					lock: true, //是否锁定
					text: "文档加载中", //显示在加载图标下方的加载文案
					background: 'rgba(0,0,0,.7)', //遮罩背景色
				});
				let arr = this.fileObj.name.split('.');
				// 对字符串进行编码
				const path = this.fileObj.url.split('/');
				var encode = encodeURI(path[path.length - 1]);
				// 对编码的字符串转化base64
				var base64 = btoa(encode); //这一行就可以字符串转base64了
				let script = document.createElement('script');
				script.type = 'text/javascript';
				script.src = `${process.env.VUE_APP_OFFICE_API}/web-apps/apps/api/documents/api.js`;
				document.body.appendChild(script);
				script.onload = () => {

					var config = {
						"width": "100%",
						"height": "100%",
						"type": "desktop",
						"documentType": this.filterType(this.fileObj.type),
						"token": "",
						"document": {
							"title": this.fileObj.name,
							"url": this.fileObj.url,
							"fileType": this.fileObj.type,
							"key": this.fileObj.id,
							"info": {
								"favorite": false,
								"owner": "document"
							},
							"permissions": {
								"comment": false,
								"copy": false,
								"download": this.fileObj.download == 1,
								"edit": false,
								"print": true,
								"fillForms": false,
								"modifyFilter": true,
								"modifyContentControl": true,
								"review": false,
								"reviewGroups": null,
								"commentGroups": {}
							}
						},
						"editorConfig": {
							"lang": 'zh-CN',
							"actionLink": null,
							"mode": "view",
							// "lang": "cn",
							"callbackUrl": `${process.env.VUE_APP_BASE_API}/api/biz/only-office/file-track/push/${this.userInfo.entCode}/${this.relativePath}?fileName=${this.fileObj.name}`,
							"user": {
								"id": this.userInfo.userId,
								"name": this.userInfo.nickname || this.userInfo.username,
								"group": this.userInfo.nickname || this.userInfo.username
							},
							"customization": {
								"anonymous": {
									"request": true,
									"label": "Guest"
								},
								"about": false,
								"chat": false,
								"comments": false,
								"feedback": false,
								"forcesave": false,
								"submitForm": false,
								"plugins": false,
								"customer": {
									"address": "Foshan",
									"info": "Some additional information",
									"logo": "https://xxx.com/logo-big.png",
									"logoDark": "https://xxx.com/logo.png",
									"mail": "xxxx",
									"name": "同望科技",
									"phone": "xxxx",
									"www": "xxxxx"
								},
								"logo": {
									"image": "http://xxxx",
									"imageDark": "http://xxxx",
									"url": "http://xxxx"
								},
							},
						},
						"events": {
							"onDocumentStateChange": function(event) {
								console.log(event)
							},
							"onRequestSaveAs": function(event) {
								console.log(event)
							},
						}
					};
					this.docEditor = new DocsAPI.DocEditor("placeholder", config);
					loading.close();
				}
			},
			filterType(str) {
				let arr = [
					'doc', 'docm', 'docx', 'docxf', 'dot', 'dotm', 'dotx', 'epub', 'fodt',
					'fb2', 'htm', 'html', 'mht', 'odt', 'oform', 'ott', 'oxps', 'pdf',
					'rtf', 'txt', 'djvu', 'xml', 'xps'
				];
				let arr1 = [
					'csv', 'fods', 'ods', 'ots', 'xls', 'xlsb', 'xlsm', 'xlsx', 'xlt', 'xltm', 'xltx'
				]
				let arr2 = [
					'fodp', 'odp', 'otp', 'pot', 'potm', 'potx', 'pps', 'ppsm', 'ppsx', 'ppt', 'pptm', 'pptx'
				]

				let a = arr.filter(i => i == str);
				let b = arr1.filter(i => i == str);
				let c = arr2.filter(i => i == str);
				if (a.length == 1) {
					return 'word'
				} else if (b.length == 1) {
					return 'cell'
				} else if (c.length == 1) {
					return 'slide'
				}

			}
		}
	}
</script>

<style scoped>
	.fileEdit {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
	}

	iframe {
		width: 90vw !important;
		height: 85vh !important;
	}
</style>
