export const ROLES = {
  USER: "USER",
  ADMIN: "ADMIN"
};

export const isOwnerOrAdmin = (roles, username, task) => {
  const isAdmin = roles.includes(ROLES.ADMIN);
  const isOwner = task?.createdBy === username;

  return isAdmin || isOwner;
};

export const canAccessApp = (roles) => {
  return roles.includes(ROLES.USER) || roles.includes(ROLES.ADMIN);
};