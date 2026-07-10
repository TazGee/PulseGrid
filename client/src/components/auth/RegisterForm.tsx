import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";
import { useNavigate } from "react-router-dom";

const MAX_PROFILE_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Invalid file result"));
    };

    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
};

export function RegisterForm({ authApi }: { authApi: IAuthAPIService }) {
  const { setAuthenticatedUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
  });

  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(
    null,
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange =
    (field: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({
        ...current,
        [field]: e.target.value,
      }));
    };

  const handleProfilePictureChange = async (
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    setError("");

    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setProfilePicture(null);
      setProfilePicturePreview(null);
      return;
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setProfilePicture(null);
      setProfilePicturePreview(null);
      e.target.value = "";
      setError("Profilna slika mora biti PNG, JPG, JPEG ili WEBP.");
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
      setProfilePicture(null);
      setProfilePicturePreview(null);
      e.target.value = "";
      setError("Profilna slika je prevelika. Maksimalna velicina je 3MB.");
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setProfilePicture(base64);
      setProfilePicturePreview(base64);
    } catch {
      setProfilePicture(null);
      setProfilePicturePreview(null);
      e.target.value = "";
      setError("Profilna slika nije mogla da se pročita.");
    }
  };

  const validate = (): string | null => {
    const username = form.username.trim();
    const name = form.name.trim();
    const email = form.email.trim();
    const password = form.password;

    if (!username || !name || !email || !password.trim()) {
      return "Sva obavezna polja moraju biti popunjena.";
    }

    if (
      username.length < 3 ||
      username.length > 30 ||
      !/^[a-zA-Z0-9.-]+$/.test(username)
    ) {
      return "Gamer tag mora imati 3-30 karaktera i sme sadržati slova, brojeve, tačku i crticu.";
    }

    if (name.length < 2 || name.length > 40) {
      return "Ime i prezime mora imati između 2 i 40 karaktera.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Email nije validan.";
    }

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      return "Lozinka mora imati najmanje 8 karaktera, jedno veliko slovo i jedan broj.";
    }

    return null;
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    const validationMessage = validate();

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      setLoading(true);

      const res = await authApi.register(
        form.username.trim(),
        form.name.trim(),
        form.email.trim(),
        form.password,
        profilePicture,
      );

      if (!res.success || !res.data) {
        setError(res.message ?? "Registracija nije uspela.");
        return;
      }

      setAuthenticatedUser(res.data.token, res.data.user);
      navigate("/landing_page");
    } catch {
      setError("Došlo je do greške prilikom registracije.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <main>
        <div className="card" id="register-panel">
          <h2 id="auth-title">Registracija</h2>

          {error && <p className="auth-error">{error}</p>}

          <form onSubmit={submit}>
            <h3>Korisničko ime</h3>
            <input
              className="input-field"
              type="text"
              value={form.username}
              onChange={handleChange("username")}
              disabled={loading}
            />

            <br />

            <h3>Ime i Prezime</h3>
            <input
              className="input-field"
              type="text"
              value={form.name}
              onChange={handleChange("name")}
              disabled={loading}
            />

            <br />

            <h3>Email</h3>
            <input
              className="input-field"
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              disabled={loading}
            />

            <br />

            <h3>Lozinka</h3>
            <input
              className="input-field"
              type="password"
              value={form.password}
              onChange={handleChange("password")}
              disabled={loading}
            />

            <br />

            <h3>Profilna slika</h3>
            <input
              title="Izaberite profilnu sliku"
              className="choose-file"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleProfilePictureChange}
              disabled={loading}
            />

            {profilePicturePreview && (
              <div
                style={{
                  marginTop: "16px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <img
                  src={profilePicturePreview}
                  alt="Pregled profilne slike"
                  style={{
                    width: "96px",
                    height: "96px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              </div>
            )}

            <br />
            <br />
            <br />

            <input
              value={loading ? "Registrovanje..." : "Registruj se"}
              className="input-button"
              type="submit"
              disabled={loading}
            />
          </form>

          <p className="auth-link-text">
            Već imaš nalog? <a href="/login">Prijavi se</a>
          </p>
        </div>
      </main>
    </>
  );
}