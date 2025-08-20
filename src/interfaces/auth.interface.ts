export interface IRegisterResponse {
  email: string;
  message: string;
}

export interface ILoginResponse {
  userId: number;
  message: string;
}

export interface IRegisterOtpResponse {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  AccessToken: string;
}

export interface ILoginOtpResponse {
  id: number;
  name: string;
  email: string;
  AccessToken: string;
}
