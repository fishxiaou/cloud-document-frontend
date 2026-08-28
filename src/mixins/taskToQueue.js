import * as storageApi from "@/api/storage";
import { saveAs } from "file-saver";
export default {
	data() {
		return {
			taskQueue: []
		}
	},
	methods: {
		addTaskToQueue(task) {
			this.taskQueue.push(task);
		},
		executeTaskQueue() {
			if (this.taskQueue.length === 0) {
				console.log('任务队列已完成');
				return;
			}

			const task = this.taskQueue.shift(); // 从队列头部取出任务
			this.downloadTask(task).then(() => {
				console.log('任务下载完成:', task.id);
				this.executeTaskQueue(); // 递归执行下一个任务
			}).catch((error) => {
				console.error('任务下载失败:', task.id, error);
				this.executeTaskQueue(); // 递归执行下一个任务
			});
		},
		downloadTask(task) {
			return new Promise(async (resolve, reject) => {
				try {
					const file = await storageApi.download(task.id);

					saveAs(file.url,file.name);
					const i = this.multipleSelection.findIndex(el => el.storageObjectId === task.id);
					this.percentage = 100 / (i + 1) * (i + 1);
					this.multipleSelectIndex = i;
					if(i + 1 === this.multipleSelection.length) {
						setTimeout(() => {
							this.isPercentage = false
						},800)
					}
					resolve();
				}catch {
					reject()
				}
			});
		}
	}
}