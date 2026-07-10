import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";
import { useNavigate } from "react-router-dom";

export function LoginForm({ authApi }: { authApi: IAuthAPIService }) {
  const { setAuthenticatedUser } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Unesite korisničko ime i lozinku.");
      return;
    }

    setLoading(true);

    const res = await authApi.login(username.trim(), password);

    setLoading(false);

    if (!res.success || !res.data) {
      setError(res.message ?? "Pogrešno korisničko ime ili lozinka.");
      return;
    }

    setAuthenticatedUser(res.data.token, res.data.user);
    navigate("/landing_page");
  };

  return (
    <>
      <main>
        <div className="card" id="login-panel">
          <h2 id="auth-title">Prijava</h2>

          {error && (
            <p className="auth-error">
              {error}
            </p>
          )}

          <form onSubmit={submit}>
            <h3>Korisničko ime</h3>
            <input
              className="input-field"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />

            <br />

            <h3>Lozinka</h3>
            <input
              className="input-field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />

            <br />
            <br />
            <br />

            <input
              value={loading ? "Prijavljivanje..." : "Prijavi se"}
              className="input-button"
              type="submit"
              disabled={loading}
            />
          </form>

          <p className="auth-link-text">
            Nemaš nalog?{" "}
            <a href="/register">Registruj se</a>
          </p>
        </div>
      </main>
    </>
  );
}