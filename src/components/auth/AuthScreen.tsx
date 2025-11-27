import { useState } from "react";
import { LoginForm } from "./LoginForm";
import { SignUpForm } from "./SignUpForm";

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<"login" | "signup">("login");

  return (
    <div className="min-h-screen flex justify-center items-center bg-dr-bg px-4">
      <div className="bg-dr-card rounded-dr-card shadow-sm p-8 w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-xl font-semibold text-dr-heading">DataRoom</h1>
          <p className="text-sm text-dr-muted">
            {mode === "login"
              ? "Sign in to manage your data rooms."
              : "Create your account to get started."}
          </p>
        </div>

        {mode === "login" ? <LoginForm /> : <SignUpForm />}

        <div className="flex justify-center">
          {mode === "login" ? (
            <button
              className="text-xs font-medium text-black/80 hover:underline"
              onClick={() => setMode("signup")}
            >
              No account yet? Sign up
            </button>
          ) : (
            <button
              className="text-xs font-medium text-black/80 hover:underline"
              onClick={() => setMode("login")}
            >
              Already registered? Log in
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
