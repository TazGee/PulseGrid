import { useEffect, useState } from "react";
import type { UserDto } from "../../models/user/UserTypes";
import { UserRole } from "../../enums/UserRole";
import type { UserRole as UserRoleType } from "../../enums/UserRole";
import Header from "../../components/layout/Header";
import defaultPhoto from "../../assets/img/person.png";
import type { IUsersAPIService } from "../../api_services/users/IUsersAPIService";

type UsersPageProps = {
  usersApi: IUsersAPIService;
};

export default function UsersPage({ usersApi }: UsersPageProps) {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [savingUserId, setSavingUserId] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadUsers = async () => {
      const res = await usersApi.getAll();

      if (!isMounted) return;

      if (res.success) {
        setUsers(res.data ?? []);
        setError("");
      } else {
        setError(res.message);
      }
    };

    void loadUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRoleChange = async (userId: number, role: UserRoleType) => {
    const previousUsers = users;

    setSavingUserId(userId);
    setMessage("");
    setUsers((current) =>
      current.map((user) => (user.id === userId ? { ...user, role } : user)),
    );

    const res = await usersApi.updateRole(userId, role);

    if (res.success) {
      setMessage("Uloga korisnika je uspešno izmenjena.");
    } else {
      setUsers(previousUsers);
      setError(res.message ?? "Greška pri promeni uloge.");
    }

    setSavingUserId(null);
  };

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "70vw" }}>
          <h2>Lista korisnika sa ulogama</h2>
          <br />

          {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
          {message && (
            <p style={{ color: "rgb(9, 172, 47)", textAlign: "center" }}>
              {message}
            </p>
          )}

          {users.length === 0 && !error ? (
            <h1 style={{ fontSize: "3vw", textAlign: "center" }}>
              Nema korisnika u bazi podataka
            </h1>
          ) : (
            <div className="lista-divova">
              {users.map((u) => (
                <div className="korisnik" key={u.id}>
                  <img
                    className="slika-korisnika"
                    src={u.profilePicture ?? defaultPhoto}
                    alt=""
                  />
                  <div className="korisnik-details">
                    <h3 className="naziv-korisnika">{u.username}</h3>
                    <div className="row">
                      <h4 className="korisnik-informacija">
                        ID:
                        <span style={{ color: "rgb(221, 202, 0)" }}> {u.id}</span>
                      </h4>
                      <h4 className="korisnik-informacija">
                        Email:
                        <span style={{ color: "rgb(221, 202, 0)" }}> {u.email}</span>
                      </h4>
                      <h4 className="korisnik-informacija">
                        Puno ime:
                        <span style={{ color: "rgb(221, 202, 0)" }}> {u.name}</span>
                      </h4>
                    </div>
                  </div>

                  <select
                    name="uloga"
                    className="select-field"
                    value={u.role}
                    disabled={savingUserId === u.id}
                    onChange={(e) =>
                      void handleRoleChange(u.id, e.target.value as UserRoleType)
                    }
                  >
                    <option value={UserRole.GAMER}>Gejmer</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}