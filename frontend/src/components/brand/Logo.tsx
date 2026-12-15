import logo from "../../../assets/logo.svg";

const Logo = ({onlyLogo = false}: {onlyLogo?: boolean}) => {
  return (
    <div className="flex items-center gap-2">
      <img src={logo} alt="GeoHeritage Logo" className="size-10" />
      {!onlyLogo && <h1 className="font-title text-xl font-semibold">GeoHeritage</h1>}
    </div>
  );
};

export default Logo;