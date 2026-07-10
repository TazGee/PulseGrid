import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RegisterForm } from "../../components/auth/RegisterForm";
import { useAuth } from "../../hooks/auth/useAuthHook";
import Header from "../../components/layout/Header";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";

type RegisterPageProps = {
  authApi: IAuthAPIService;
};

export default function RegisterPage({ authApi }: RegisterPageProps) {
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
        <RegisterForm authApi={authApi} />
      </main>
    </>
  );
}
