<template>
	<div class="navbar display-align-center">
        <div class="display-align-center">
            <hamburger id="hamburger-container" :is-active="sidebar.opened" class="hamburger-container pointer" @toggleClick="toggleSideBar" />

            <breadcrumb id="breadcrumb-container" />
        </div>

		<div class="display-align-center">
			<search id="header-search" class="right-menu-item" />

			<el-dropdown class="avatar-container display-align-center right-menu-item hover-effect pointer" size="medium" placement="bottom" trigger="click" @visible-change="handleVisibleChange">
				<div class="display-align-center">
					<el-avatar class="user-avatar" :src="avatar" icon="el-icon-user-solid" fit="contain" alt="用户头像" shape="circle" />
                    <span class="username">{{nickname}}</span>
					<i :class="isVisible ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" style="font-size: 12px;" />
				</div>
				<el-dropdown-menu slot="dropdown">
					<el-dropdown-item @click.native="visibleDialog = true">修改密码</el-dropdown-item>
					<el-dropdown-item @click.native="logout">退出登录</el-dropdown-item>
				</el-dropdown-menu>
			</el-dropdown>
		</div>
		
		<el-dialog width="350px" append-to-body :visible.sync="visibleDialog">
			<title-area slot="title" title="修改密码"></title-area>
			<el-form ref="form" label-position="right" label-width="60px" hide-required-asterisk :model="formInfo" :rules="formRules" @closed="closeDialog">
				<el-form-item label="旧密码" prop="oldPassword">
					<el-input type="password" tabindex="1" show-password v-model="formInfo.oldPassword"></el-input>
				</el-form-item>
				<el-form-item label="新密码" prop="newPassword">
					<el-input type="password" tabindex="2" show-password v-model="formInfo.newPassword"></el-input>
				</el-form-item>
				<el-form-item label="确认密码" prop="confirmPassword">
					<el-input type="password" tabindex="3" show-password v-model="formInfo.confirmPassword" @keyup.enter.native="submit"></el-input>
				</el-form-item>
			</el-form>
			<div slot="footer">
			    <el-button @click="visibleDialog = false">取消</el-button>
			    <el-button type="primary" @click="submit">确认</el-button>
			</div>
		</el-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import Breadcrumb from './components/Breadcrumb';
import Hamburger from './components/Hamburger';
import Search from './components/HeaderSearch';
import Crypto from '@/utils/crypto';
import Cookies from 'js-cookie';
import { updatePwd } from '@/api/user';
export default {
	components: {
		Breadcrumb,
		Hamburger,
		Search
	},
	computed: {
		...mapGetters(['sidebar', 'userInfo'])
	},
	data() {
		const vNewPassword = (rule, value, callback) => {
			value === this.formInfo.oldPassword ? callback(new Error('新密码不能与旧密码相同')) : callback()
		};
		const vConfirmPassword = (rule, value, callback) => {
			value !== this.formInfo.newPassword ? callback(new Error('两次密码不一致')) : callback()
		};
		return {
			avatar: '',
			nickname: '',
            isVisible: false,
			visibleDialog: false,
			formInfo: {
				oldPassword: '',
				newPassword: '',
				confirmPassword: '',
			},
			formRules: {
			    oldPassword: [
					{ required: true, trigger: 'blur', message: '旧密码不能为空！' },
					{ min: 6, max: 16, trigger: 'blur', message: '长度在6到16个字符' }
				],
			    newPassword: [
					{ required: true, trigger: 'blur', message: '新密码不能为空！' },
					{ min: 6, max: 16, trigger: 'blur', message: '长度在6到16个字符' },
					{ trigger: 'blur', validator: vNewPassword }
				],
				confirmPassword: [
					{ required: true, trigger: 'blur', message: '确认密码不能为空！' },
					{ trigger: 'blur', validator: vConfirmPassword }
				]
			},
		}
	},
	mounted() {
		// const userInfo = Crypto.decrypt(Cookies.get('USER_INFO'));
		const userInfo = Cookies.get('USER_INFO') ? JSON.parse(Cookies.get('USER_INFO')) : {};
		if (!userInfo.username) {
			setTimeout(() => {
				this.avatar = userInfo.avatar;
				this.nickname = userInfo.nickname || userInfo.username;
			}, 3000);
		} else {
			this.avatar = userInfo.avatar;
			this.nickname = userInfo.nickname || userInfo.username;
		}
	},
	methods: {
		toggleSideBar() {
			this.$store.dispatch('app/toggleSideBar');
		},
		logout() {
			this.$confirm('此操作会退出系统，是否确定！', '登出操作', {
				showClose: false,
				closeOnClickModal: false,
				closeOnPressEscape: false,
				type: 'warning'
			}).then(() => {
				this.$message({
					message: '正在跳转...',
					type: 'success',
					duration: 1100,
					onClose: async () => {
						await this.$store.dispatch('user/logout');
						this.$router.push('/login');
					}
				});
			}).catch(() => {});
		},
        handleVisibleChange(val) {
            this.isVisible = val;
        },
		submit() {
			this.$refs.form.validate(valid => {
				if (valid === false) return;
				const obj = {
					oldPassword: this.formInfo.oldPassword,
					newPassword: this.formInfo.newPassword,
				} 
				updatePwd(obj).then(() => {
					this.$message({
						message: '操作成功',
						type: 'success',
						duration: 1000,
						onClose: () => {
							this.visibleDialog = false;
						}
					});
				}) 
			})
		},
		closeDialog() {
			this.$refs.form.clearValidate();
		}
	}
};
</script>

<style lang="scss" scoped>
::v-deep .el-form-item__label {
	line-height: 32px !important;
}
.navbar {
	height: 50px;
	overflow: hidden;
	background: #fff;
	box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    justify-content: space-between;
	.hamburger-container {
		transition: background 0.3s;
		-webkit-tap-highlight-color: transparent;
		&:hover {
			background: rgba(0, 0, 0, 0.025);
		}
	}
	.right-menu-item {
		padding: 0 8px;
		height: 100%;
		font-size: 18px;
		color: #5a5e66;
		&.hover-effect {
			transition: background 0.3s;
		}
	}
	.avatar-container {
		margin-right: 15px;
		.user-avatar {
			width: 35px;
			height: 35px;
			line-height: 35px;
			font-size: 16px;
		}
		.username {
			font-size: 15px;
			margin: 0 7px;
		}
	}
}
</style>
