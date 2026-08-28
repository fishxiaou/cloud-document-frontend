const getters = {
  sidebar: state => state.app.sidebar,
  size: state => state.app.size,
  device: state => state.app.device,
  externalParams: state => state.app.externalParams,

  visitedViews: state => state.tagsView.visitedViews,
  cachedViews: state => state.tagsView.cachedViews,

  token: state => state.user.token,
  roles: state => state.user.roles,
  userRole: state => state.user.userRole,


  permission_routes: state => state.permission.routes,
}
export default getters
