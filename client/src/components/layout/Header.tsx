import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { usePendingTeamInvitations } from "../../hooks/teams/usePendingTeamInvitations";
import defaultProfilePicture from "../../assets/img/person.png";
import notificationBell from "../../assets/img/notification-bell.png";
import teamInvitationIcon from "../../assets/img/team-invitation.png";

type OpenHeaderMenu = "none" | "user" | "notifications";

const getProfilePictureSrc = (profilePicture?: string | null): string => {
  if (profilePicture && profilePicture.trim().length > 0) {
    return profilePicture;
  }

  return defaultProfilePicture;
};

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement | null>(null);

  const { isAuthenticated, user, logout } = useAuth();

  const [openMenu, setOpenMenu] = useState<OpenHeaderMenu>("none");
  const [menuOpenedOnPath, setMenuOpenedOnPath] = useState(location.pathname);

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";
  const dashboardLabel =
    user?.role === "admin" ? "Admin dashboard" : "Dashboard";

  const { pendingInvitations, pendingInvitationsCount } =
    usePendingTeamInvitations(isAuthenticated, location.pathname);

  const isUserMenuOpen =
    openMenu === "user" && menuOpenedOnPath === location.pathname;

  const isNotificationMenuOpen =
    openMenu === "notifications" && menuOpenedOnPath === location.pathname;

  useEffect(() => {
    const closeMenusOnOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current) {
        return;
      }

      if (!menuRef.current.contains(event.target as Node)) {
        setOpenMenu("none");
      }
    };

    document.addEventListener("mousedown", closeMenusOnOutsideClick);

    return () => {
      document.removeEventListener("mousedown", closeMenusOnOutsideClick);
    };
  }, []);

  const closeMenus = () => {
    setOpenMenu("none");
  };

  const navigateFromMenu = (path: string) => {
    closeMenus();
    navigate(path);
  };

  const handleLogout = () => {
    closeMenus();
    logout();
    navigate("/login");
  };

  const toggleNotificationMenu = () => {
    setMenuOpenedOnPath(location.pathname);

    setOpenMenu((current) =>
      current === "notifications" && menuOpenedOnPath === location.pathname
        ? "none"
        : "notifications",
    );
  };

  const toggleUserMenu = () => {
    setMenuOpenedOnPath(location.pathname);

    setOpenMenu((current) =>
      current === "user" && menuOpenedOnPath === location.pathname
        ? "none"
        : "user",
    );
  };

  const profilePictureSrc = getProfilePictureSrc(user?.profilePicture);

  return (
    <header>
      <div className="logo">
        <div className="logo-dot" />

        <h1
          className="header-naslov"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          PulseGrid
        </h1>
      </div>

      <nav>
        <button
          className="header-nav-btn"
          onClick={() => navigate("/landing_page")}
        >
          Početna
        </button>

        {isAuthenticated && (
          <button
            className="header-nav-btn"
            onClick={() => navigate(dashboardPath)}
          >
            {user?.role === "admin" ? "Admin" : "Dashboard"}
          </button>
        )}

        <button
          className="header-nav-btn"
          onClick={() => navigate("/tournaments")}
        >
          Turniri
        </button>

        <button
          className="header-nav-btn"
          onClick={() => navigate("/games")}
        >
          Igre
        </button>

        <button
          className="header-nav-btn"
          onClick={() => navigate("/about")}
        >
          O nama
        </button>
      </nav>

      <div>
        {isAuthPage ? (
          <span className="header-auth-text">Autentikacija</span>
        ) : isAuthenticated ? (
          <div className="header-actions" ref={menuRef}>
            <div className="header-notification-menu-container">
              <button
                className="header-notification-button"
                type="button"
                aria-label="Pozivnice"
                onClick={toggleNotificationMenu}
              >
                <img
                  className="header-notification-icon"
                  src={notificationBell}
                  alt="Pozivnice"
                />

                {pendingInvitationsCount > 0 && (
                  <span className="header-notification-badge">
                    {pendingInvitationsCount}
                  </span>
                )}
              </button>

              {isNotificationMenuOpen && (
                <div className="header-notification-menu">
                  <div className="header-notification-menu-title">
                    Obaveštenja
                  </div>

                  {pendingInvitations.length > 0 ? (
                    pendingInvitations.map((invitation) => (
                      <button
                        className="header-notification-menu-item"
                        type="button"
                        key={invitation.invitationId}
                        onClick={() => navigateFromMenu("/invitations")}
                      >
                        <img
                          className="header-notification-item-icon"
                          src={teamInvitationIcon}
                          alt="Pozivnica"
                        />

                        <span>
                          Kapiten tima {invitation.teamName} vas je pozvao u
                          tim.
                        </span>
                      </button>
                    ))
                  ) : (
                    <button
                      className="header-notification-menu-empty"
                      type="button"
                      onClick={() => navigateFromMenu("/invitations")}
                    >
                      Nemate novih obaveštenja.
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="header-user-menu-container">
              <button
                className="header-user"
                type="button"
                onClick={toggleUserMenu}
              >
                <div className="profile-button">
                  <img
                    className="header-profilna"
                    src={profilePictureSrc}
                    alt="Profilna slika"
                  />

                  {user?.username ?? "Gost"}
                </div>
              </button>

              {isUserMenuOpen && (
                <div className="header-user-menu">
                  <button
                    className="header-user-menu-item"
                    type="button"
                    onClick={() => navigateFromMenu("/edit_profile")}
                  >
                    Izmeni profil
                  </button>

                  <button
                    className="header-user-menu-item"
                    type="button"
                    onClick={() => navigateFromMenu(dashboardPath)}
                  >
                    {dashboardLabel}
                  </button>

                  <button
                    className="header-user-menu-item header-user-menu-item-danger"
                    type="button"
                    onClick={handleLogout}
                  >
                    Izlogujte se
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <button className="header-btn" onClick={() => navigate("/login")}>
            Prijava
          </button>
        )}
      </div>
    </header>
  );
}