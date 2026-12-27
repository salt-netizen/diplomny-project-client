const roleHome = {
  admin: '/admin',
  owner: '/owner',
  touristcompanymanager: '/manager',
};

export function getRoleHome(user) {
  return roleHome[user?.role?.toLowerCase()] || '/account';
}