export const authConfig = {
    clientId: 'task-frontend',
    authorizationEndpoint: 'http://localhost:8443/realms/internship-task-realm/protocol/openid-connect/auth',
    tokenEndpoint: 'http://localhost:8443/realms/internship-task-realm/protocol/openid-connect/token',
    redirectUri: 'http://localhost:5173',
    scope: 'openid profile offline_access',
    logoutEndpoint:
    "http://localhost:8443/realms/internship-task-realm/protocol/openid-connect/logout",
    logoutRedirect: "http://localhost:5173",
    autoRefresh: true
}