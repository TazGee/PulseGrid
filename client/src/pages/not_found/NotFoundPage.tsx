import Header from "../../components/layout/Header";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <>
      <Header />
      <main>
        <div className="lista-panel" style={{ 'width': '50%', 'height': '12vw'}}>
          <h1 style={{ 'fontSize': '3vw' }}>
          Stranica nije pronadjena...
          </h1>
          <button className="card-btn" onClick={() => { navigate("/landing_page"); }}>
            Nazad na početnu...
          </button>
        </div>
      </main>
    </>
  );
}
