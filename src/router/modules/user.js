import Layout from '@/layout'
import EmptyLayout from '@/components/EmptyLayout'

const userRouter = {
    path: '/user-mng',
    name: 'User',
	component: Layout,
	meta: {
		title: '用户管理',
		icon: 'icon_guanli',
		roles: [
			'user:query:list', 'user:change:add-edit', 'user:change:delete',
			'role:query:list', 'role:change:add-edit', 'role:change:delete',
			'org:query:list', 'org:change:add-edit', 'org:change:delete'
		]
	},
	children: [
        {
            path: 'user',
            component: EmptyLayout,
            name: 'UserBox',
            meta: {
                roles: [
                    'user:query:list', 'user:change:add-edit', 'user:change:delete'
                ]
            },
            children: [
                {
                    path: 'list',
                    component: () => import('@/views/user-mng/user/list'),
                    name: 'UserList',
                    meta: {
                        title: '用户',
                        icon: 'icon_yonghu',
                        roles: [
                            'user:query:list', 'user:change:add-edit', 'user:change:delete'
                        ]
                    },
                },
                {
                    path: 'edit',
                    component: () => import('@/views/user-mng/user/edit'),
                    name: 'UserEdit',
                    hidden: true,
                    meta: {
                        title: '用户新增/编辑',
                        roles: [
                            'user:change:add-edit'
                        ]
                    },
                },
            ]
        },
        {
            path: 'org',
            component: () => import('@/views/user-mng/org'),
            name: 'Org',
            meta: {
                title: '机构',
                icon: 'icon_jigpu',
                roles: [
                    'org:query:list', 'org:change:add-edit', 'org:change:delete'
                ]
            }
        },
        {
            path: 'role',
            component: EmptyLayout,
            name: 'Role',
            meta: {
                roles: [
                    'org:query:list', 'org:change:add-edit', 'org:change:delete'
                ]
            },
            children: [
                {
                    path: 'list',
                    component: () => import('@/views/user-mng/role/list'),
                    name: 'RoleList',
                    meta: {
                        title: '角色',
                        icon: 'icon_juese',
                        roles: [
                            'org:query:list', 'org:change:add-edit', 'org:change:delete'
                        ]
                    },
                },
                {
                    path: 'edit',
                    component: () => import('@/views/user-mng/role/edit'),
                    name: 'RoleEdit',
                    hidden: true,
                    meta: {
                        title: '角色新增/编辑',
                        roles: [
                            'org:change:add-edit'
                        ]
                    },
                }
            ]
        }
	]
}

export default userRouter
