// Текущий пользователь (ответ /auth/me). Поле role нужно для AdminGuard в 25.4.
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

// Ответ /auth/login: два токена и данные пользователя.
export interface IAuth {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthLoginResponse extends IAuth {
  id: number;
  username: string;
}
