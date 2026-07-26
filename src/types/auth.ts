export interface SignUp {
  name: string,
  email: string,
  password: string,
  confirm: string,
  image?: string,
  callbackURL?: string,
  rememberMe?: boolean,
}

export interface SignIn {
  email: string;
  password: string;
  callbackURL?: string;
  rememberMe?: boolean;
}

const err_codes = [
  'INCOMPLETE_DATA',
  'PASSWORDS_CONF_ERR',
  'SIGNUP_ERROR',
  'UNKNOWN',
  'SUCCESS'
] as const;

export interface AuthResult {
  status: boolean,
  code: typeof err_codes[number],
  message?: string,
}
