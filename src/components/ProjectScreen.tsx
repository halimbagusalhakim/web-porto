const rows = (items: [string, string, string?][]) =>
  items.map(([a, b, c]) => (
    <div className="s-row" key={a}><span>{a}{c && <small>{c}</small>}</span><b>{b}</b></div>
  ));

const car = (x: number, y: number, w: number, h: number, label: string) => (
  <g key={label}>
    <rect className="s-solid" x={x + w * 0.14} y={y + h * 0.16} width={w * 0.72} height={h * 0.68} rx={w * 0.14} />
    <rect className="s-box" x={x} y={y} width={w} height={h} rx="3" />
    <text x={x} y={y - 6}>{label}</text>
  </g>
);

/** Ilustrasi cover per project, dipakai selama belum ada gambar. Angkanya dari CV. */
const screens: Record<string, React.ReactNode> = {
  "atcs-traffic-intelligence": (
    <div className="s-window s-art">
      <svg viewBox="0 0 330 230">
        <path className="s-pale" d="M118 0H212L330 230H0Z" />
        <path className="s-lane" d="M150 0L112 230M181 0L218 230" />
        <path className="s-trail" d="M132 26C125 64 108 98 90 126M167 20C168 38 167 54 166 68M197 34C208 72 224 104 242 130" />
        {car(48, 150, 62, 56, "Car")}
        {car(150, 92, 30, 38, "Bike")}
        {car(222, 156, 72, 62, "Bus")}
      </svg>
    </div>
  ),
  "qa-automation-tools": (
    <div className="s-window">
      <strong className="s-title">Login page test</strong>
      {rows([["Open the login page", "Passed"], ["Fill in email and password", "Passed"], ["Click Log in", "Passed"], ["Check the home page", "Running"]])}
    </div>
  ),
  "multiscale-temporal-fusion": (
    <div className="s-window s-stats">
      <strong className="s-title">Versus a single frame</strong>
      {rows([["mAP", "+3.32%"], ["Precision", "+6.60%"], ["Latency", "39.75 ms", "Per frame, NVIDIA L4"]])}
    </div>
  ),
  "mr-dart": (
    <div className="s-window s-art">
      <svg viewBox="0 0 330 230">
        <path className="s-floor" d="M0 204H330" />
        <rect className="s-solid" x="40" y="138" width="78" height="46" rx="8" />
        <path className="s-arm" d="M92 140L110 104" />
        <circle className="s-wheel" cx="58" cy="190" r="14" /><circle className="s-wheel" cx="100" cy="190" r="14" />
        <path className="s-trail" d="M116 92C158 18 224 14 258 74" />
        <circle className="s-ball" cx="186" cy="33" r="13" />
        <rect className="s-box" x="280" y="22" width="8" height="66" rx="2" />
        <path className="s-arm" d="M236 80H280M284 88V204" />
        <path className="s-net" d="M240 82L247 108H269L276 82" />
      </svg>
    </div>
  ),
  "sleman-rainfall-prediction": (
    <div className="s-window s-stats">
      <strong className="s-title">Daily rainfall, 2015 to 2025</strong>
      {rows([["MAE", "7.82 mm"], ["RMSE", "15.34 mm"], ["Input features", "11"]])}
    </div>
  ),
  "jakarta-air-quality": (
    <div className="s-window s-stats">
      <strong className="s-title">One day ahead</strong>
      {rows([["Daily ISPU records", "5,538"], ["Features", "47"], ["MAE", "−8.8%", "Versus the persistence baseline"]])}
    </div>
  ),
  "kleben-mancasan-website": (
    <div className="s-phone">
      <small>Community site</small>
      <strong className="s-title">Kleben–Mancasan</strong>
      {rows([["News", "", "What is happening nearby"], ["Activities", "", "Community events"], ["Businesses", "", "Small shops in the area"], ["Announcements", "", "From padukuhan staff"]])}
    </div>
  ),
  "stock-data-etl": (
    <div className="s-window s-art">
      <svg viewBox="0 0 330 230">
        <path className="s-trail" d="M70 115H260" />
        {[["Collect", "Stock prices", 60], ["Clean", "Python", 165], ["Store", "MySQL", 270]].map(([a, b, x]) => (
          <g key={a} textAnchor="middle">
            <circle className="s-node" cx={x} cy="115" r="17" />
            <text x={x} y="76">{a}</text>
            <text className="s-sub" x={x} y="160">{b}</text>
          </g>
        ))}
      </svg>
    </div>
  ),
};

export const hasScreen = (slug: string) => slug in screens;

export function ProjectScreen({ slug }: { slug: string }) {
  return <div className="screen" aria-hidden="true">{screens[slug]}</div>;
}
