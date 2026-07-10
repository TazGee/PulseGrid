import tournament from "../../assets/img/tournament.png";
import joystick from "../../assets/img/joystick.png";
import person from "../../assets/img/person.png";
import admin from "../../assets/img/admin.png";
import about from "../../assets/img/about.png";

import Header from "../../components/layout/Header";
import { LandingFeatureCard } from "../../components/cards/LandingFeatureCard";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const accountCard = !isAuthenticated
    ? {
        imageSrc: person,
        title: "Pridružite nam se",
        description:
          "Kreirajte nalog i postanite deo esports zajednice. Takmičite se, pratite rezultate i upravljajte timovima.",
        buttonText: "Registracija",
        onClick: () => navigate("/register"),
      }
    : user?.role === "admin"
      ? {
          imageSrc: admin,
          title: "Administratorski dashboard",
          description:
            "Upravljajte kompletnom aplikacijom, turnirima, timovima i korisnicima. Možete pregledati i audit log, kao i health baze podataka.",
          buttonText: "Prikaži dashboard",
          onClick: () => navigate("/admin"),
        }
      : {
          imageSrc: person,
          title: "Korisnički dashboard",
          description:
            "Upravljajte vašim timovima, učešćima u mečevima i još mnogim stvarima.",
          buttonText: "Prikaži dashboard",
          onClick: () => navigate("/dashboard"),
        };

  return (
    <>
      <Header />
      <main>
        <div className="grid-container">
          <LandingFeatureCard
            imageSrc={tournament}
            title="Turniri"
            description="Uživo pratite sve aktivne turnire i statistike mečeva na njima. Navijajte za svoj omiljeni tim i pratite njegov put do pobede!"
            buttonText="Prikaži sve turnire"
            onClick={() => navigate("/tournaments")}
          />

          <LandingFeatureCard
            imageSrc={joystick}
            title="Dostupne igre"
            description="Pogledajte listu igara koje su dostupne na našim turnirima, jer se baš ovde možda nalazi igra koja će vas privući da se prijavite na neki od naših turnira."
            buttonText="Prikaži listu igara"
            onClick={() => navigate("/games")}
          />

          <LandingFeatureCard {...accountCard} />

          <LandingFeatureCard
            imageSrc={about}
            title="Nešto o nama"
            description="Ukoliko želite da se dodatno informišete o nama i steknete neki vid poverenja, predlažemo vam da posetite ovu stranicu i malo nas bolje upoznate."
            buttonText="Bolje nas upoznajte"
            onClick={() => navigate("/about")}
          />
        </div>
      </main>
    </>
  );
}
