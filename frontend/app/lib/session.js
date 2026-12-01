
export function getUserToken() {
  return sessionStorage.getItem("userToken");
}

export function setUserToken(token) {
  sessionStorage.setItem("userToken", token);
}
