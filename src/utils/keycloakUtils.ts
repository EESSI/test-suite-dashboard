function checkRoles(roles, allowedRoles){
  return roles?.some(value => allowedRoles?.includes(value));
}
export {checkRoles}