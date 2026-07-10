import Header from "../../components/layout/Header";

import developerPNG from "../../assets/img/developer.png";
import ftnPNG from "../../assets/img/ftn.png";

export default function AboutPage() {
 return(
    <>
    <Header />
    <main className="lista-main">
      <div className="lista-panel" style={{ 'width': '50%' }}>
         <h1 style={{ 'fontSize': '1.7vw' }}>
            O stranici
         </h1>
         <p style={{ 'textAlign': 'justify' }}>
            - PulseGrid je distribuirana platforma za organizaciju esports turnira. Nudi mogućnost organizatorima da kreiraju 
                     turnire i uređuju turnire, dok takođe omogućava igračima da kreiraju timove i učestvuju na turnirima.
            <br />
            - Igračima je omogućemo međusobno pozivanje u timove, 
                     praćenje mečeva i praćenje sopstvenih rezultata putem user dashboard-a. Administratorima je omogućeno kreiranje turnira, dodavanje igara, upravljanje mečevima 
                     i turnirima, kao i praćenje svih aktivnosti na stranici.
         </p>
         <br />
         <h3>
            Kreatori web aplikacije
         </h3>
         <div className="lista-divova">
            <div className="igra">
            <img className="slika-igrice" src={developerPNG} alt="" />
            <div className="turnir-info">
               <h3 id="naziv-turnira">
                  Stefanović Pavle
               </h3>
               <div className="igra-details">
                  <h4 className="igra-informacija" id="igra-zanr-igre">
                  Indeks:
                  <span style={{ 'color': 'rgb(221, 202, 0)' }}>
                     PR41/2023
                  </span>
                  </h4>
                  <h4 className="igra-informacija" id="igra-broj-igraca">
                  Grupa:
                  <span style={{ 'color': 'rgb(189, 225, 255)' }}>
                     3
                  </span>
                  </h4>
               </div>
            </div>
            <img className="slika-igrice" src={ftnPNG} alt="" />
            </div>
            <div className="igra">
            <img className="slika-igrice" src={developerPNG} alt="" />
            <div className="turnir-info">
               <h3 id="naziv-turnira">
                  Žilić Milan
               </h3>
               <div className="igra-details">
                  <h4 className="igra-informacija" id="igra-zanr-igre">
                  Indeks:
                  <span style={{ 'color': 'rgb(221, 202, 0)' }}>
                     PR43/2023
                  </span>
                  </h4>
                  <h4 className="igra-informacija" id="igra-broj-igraca">
                  Grupa:
                  <span style={{ 'color': 'rgb(189, 225, 255)' }}>
                     3
                  </span>
                  </h4>
               </div>
            </div>
            <img className="slika-igrice" src={ftnPNG} alt="" />
            </div>
            <div className="igra">
            <img className="slika-igrice" src={developerPNG} alt="" />
            <div className="turnir-info">
               <h3 id="naziv-turnira">
                  Skopljak Aleksandar
               </h3>
               <div className="igra-details">
                  <h4 className="igra-informacija" id="igra-zanr-igre">
                  Indeks:
                  <span style={{ 'color': 'rgb(221, 202, 0)' }}>
                     PR49/2023
                  </span>
                  </h4>
                  <h4 className="igra-informacija" id="igra-broj-igraca">
                  Grupa:
                  <span style={{ 'color': 'rgb(189, 225, 255)' }}>
                     3
                  </span>
                  </h4>
               </div>
            </div>
            <img className="slika-igrice" src={ftnPNG} alt="" />
            </div>
            <div className="igra">
            <img className="slika-igrice" src={developerPNG} alt="" />
            <div className="turnir-info">
               <h3 id="naziv-turnira">
                  Tasić Nikola
               </h3>
               <div className="igra-details">
                  <h4 className="igra-informacija" id="igra-zanr-igre">
                  Indeks:
                  <span style={{ 'color': 'rgb(221, 202, 0)' }}>
                     PR68/2023
                  </span>
                  </h4>
                  <h4 className="igra-informacija" id="igra-broj-igraca">
                  Grupa:
                  <span style={{ 'color': 'rgb(189, 225, 255)' }}>
                     4
                  </span>
                  </h4>
               </div>
            </div>
            <img className="slika-igrice" src={ftnPNG} alt="" />
            </div>
         </div>
      </div>
      </main>
    </>
 );
}