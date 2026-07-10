type DashboardActionCardProps = {
  imageSrc: string;
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
};

export function DashboardActionCard({
  imageSrc,
  title,
  description,
  buttonText,
  onClick,
}: DashboardActionCardProps) {
  return (
    <div className="dashboard-card">
      <div className="dashboard-icon">
        <img src={imageSrc} alt="" />
      </div>

      <div className="dashboard-card-content">
        <h2>{title}</h2>
        <p>{description}</p>
        <button className="card-btn" onClick={onClick}>
          {buttonText}
        </button>
      </div>
    </div>
  );
}
