import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LoginForm } from "../../components/auth/LoginForm";
import { useAuth } from "../../hooks/auth/useAuthHook";
import Header from "../../components/layout/Header";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";

type LoginPageProps = {
  authApi: IAuthAPIService;
};

export default function LoginPage({ authApi }: LoginPageProps) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    navigate("/landing_page");
  }, [isAuthenticated, user, navigate]);

  return (
    <>
      <Header />
      <main>
        <LoginForm authApi={authApi} />
      </main>
    </>
  );
}
