type LandingFeatureCardProps = {
  imageSrc: string;
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
};

export function LandingFeatureCard({
  imageSrc,
  title,
  description,
  buttonText,
  onClick,
}: LandingFeatureCardProps) {
  return (
    <div className="card">
      <div className="icon">
        <img src={imageSrc} alt="" />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <br />
      <button className="card-btn" onClick={onClick}>
        {buttonText}
      </button>
    </div>
  );
}
