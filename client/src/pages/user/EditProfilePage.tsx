import { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import defaultPicture from "../../assets/img/person.png";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { useNavigate } from "react-router-dom";
import type { IUsersAPIService } from "../../api_services/users/IUsersAPIService";
import type { AuthUser } from "../../types/auth/AuthUser";

type EditProfilePageProps = {
  usersApi: IUsersAPIService;
};

const MAX_PROFILE_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

export default function EditProfilePage({ usersApi }: EditProfilePageProps) {
  const { user, token, setAuthenticatedUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  if (!user || !token) {
    return null;
  }

  return (
    <EditProfileForm
      usersApi={usersApi}
      user={user}
      token={token}
      setAuthenticatedUser={setAuthenticatedUser}
    />
  );
}

type EditProfileFormProps = {
  usersApi: IUsersAPIService;
  user: AuthUser;
  token: string;
  setAuthenticatedUser: (token: string, user: AuthUser) => void;
};

function EditProfileForm({
  usersApi,
  user,
  token,
  setAuthenticatedUser,
}: EditProfileFormProps) {
  const [username, setUsername] = useState(user.username);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const [profilePicture, setProfilePicture] = useState<string | null>(
    user.profilePicture ?? null,
  );

  const [profilePicturePreview, setProfilePicturePreview] = useState<string>(
    user.profilePicture && user.profilePicture.trim().length > 0
      ? user.profilePicture
      : defaultPicture,
  );

  const [message, setMessage] = useState("");

  const handleProfilePictureChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Profilna slika mora biti PNG, JPG, JPEG ili WEBP format.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
      setMessage("Profilna slika ne sme biti veca od 3MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        setMessage("Greska pri ucitavanju profilne slike.");
        return;
      }

      setProfilePicture(result);
      setProfilePicturePreview(result);
      setMessage("");
    };

    reader.onerror = () => {
      setMessage("Greska pri ucitavanju profilne slike.");
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const response = await usersApi.updateProfile(token, {
      username,
      name,
      email,
      profilePicture,
    });

    setMessage(response.message ?? "");

    if (response.success && response.data) {
      setAuthenticatedUser(response.data.token, response.data.user);
          
      const updatedProfilePicture = response.data.user.profilePicture;

      setProfilePicture(updatedProfilePicture ?? null);
      setProfilePicturePreview(
        updatedProfilePicture && updatedProfilePicture.trim().length > 0
          ? updatedProfilePicture
          : defaultPicture,
      );
    }
  };

  return (
    <>
      <Header />

      <main>
        <div className="team-card">
          <form id="izmena-profila" onSubmit={handleSubmit}>
            <h2
              style={{
                textAlign: "center",
                fontSize: "32px",
              }}
            >
              Uredjivanje profila
            </h2>

            <br />

            <div className="row">
              <div className="team-panel">
                <div className="uredjivanje-profila-lista">
                  <div className="uredjivanje-profila-polje">
                    <p>Korisnicko ime</p>

                    <input
                      type="text"
                      className="input-field"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />

                    <p>Ime i Prezime</p>

                    <input
                      type="text"
                      className="input-field"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />

                    <p>Email</p>

                    <input
                      type="email"
                      className="input-field"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <br />
                </div>
              </div>

              <div className="team-panel">
                <div className="uredjivanje-profila-lista">
                  <div className="uredjivanje-profila-polje">
                    <img
                      src={profilePicturePreview}
                      className="edit-profile-izmena-slike"
                      alt="Profilna slika"
                    />

                    <input
                      title="Izaberite novu profilnu sliku"
                      className="choose-file"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleProfilePictureChange}
                    />

                    <br />
                  </div>

                  <br />
                </div>
              </div>
            </div>

            <br />
            <br />

            {message && (
              <p
                style={{
                  textAlign: "center",
                  marginBottom: "20px",
                }}
              >
                {message}
              </p>
            )}

            <input type="submit" className="input-button" value="Izmeni" />
          </form>
        </div>
      </main>
    </>
  );
}