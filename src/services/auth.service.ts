import { authClient } from "@/lib/auth-client";
import { AuthResult, SignUp, SignIn } from "@/types/auth";

export const AuthService = {
  async handleCredentialsSignUp({
    name,
    email,
    password,
    confirm,
    image,
    callbackURL,
    rememberMe,
  }: SignUp): Promise<AuthResult> {
    if (!name || !email || !password || !confirm) {
      return {
        status: false,
        code: "INCOMPLETE_DATA",
        message: "Please make sure name, email, password and confirm field are filled in!",
      };
    }

    if (password !== confirm) {
      return {
        status: false,
        code: "PASSWORDS_CONF_ERR",
        message: "Password and Confirmation do not match!",
      };
    }

    const { data, error } = await authClient.signUp.email({
      name: name,
      email: email,
      password: password,
      image: image,
      callbackURL: callbackURL,
    });

    console.log(data, error);

    if (error) {
      return {
        status: false,
        code: "SIGNUP_ERROR",
        message: error.message || "Failed to create account. Please try again.",
      };
    }

    return {
      status: true,
      code: "SUCCESS",
      message: "Successful Signup",
    };
  },

  async handleCredentialsSignIn({
    email,
    password,
    callbackURL,
    rememberMe,
  }: SignIn): Promise<AuthResult> {
    if (!email || !password) {
      return {
        status: false,
        code: "INCOMPLETE_DATA",
        message: "Please make sure email and password field are filled in!",
      };
    }

    const { data, error } = await authClient.signIn.email({
      email: email,
      password: password,
      rememberMe: rememberMe,
      callbackURL: callbackURL,
    });

    console.log(data, error);

    if (error) {
      return {
        status: false,
        code: "UNKNOWN",
        message: error.message || "Invalid email or password. Please try again.",
      };
    }

    return {
      status: true,
      code: "SUCCESS",
      message: "Successful login",
    };
  },

  async handleGithubSignIn(): Promise<AuthResult> {
    const { data, error } = await authClient.signIn.social({
      provider: "github",
    });

    console.log(data, error);

    if (error) {
      return {
        status: false,
        code: "UNKNOWN",
        message: error.message || "Failed to authenticate with GitHub.",
      };
    }

    return {
      status: true,
      code: "SUCCESS",
      message: "Welcome Back!",
    };
  },
};
