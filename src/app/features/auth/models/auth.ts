export interface IAuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  role: string;
}

export interface ILoginRequest {
  username: string;
  password: string;
}

export interface IAuth {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthLoginResponse extends IAuth {
  id: number;
  username: string;
}
