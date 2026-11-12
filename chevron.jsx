// chevron.jsx — Mayora brand mark: a stacked double-chevron in deep olive.
// Exact paths lifted from the Figma source (etapa 1).
//   TopChevron  — notched chevron, viewBox 142×85
//   BottomChevron — simple chevron, viewBox 124×85 (this one is the "character")
//   MayoraLogo  — the two stacked with overlap
//   MiniMark    — small chevron used inside the Mayora avatar

const OLIVE = '#272B00';

// Simple chevron (bottom of the logo, and the flying character)
function BottomChevron({ h = 85, color = OLIVE, style = {} }) {
  const w = (124 / 85) * h;
  return (
    <svg width={w} height={h} viewBox="0 0 124 85" style={{ display: 'block', ...style }}>
      <path
        d="M 0 0 L 23.846 0 L 62 37.778 L 100.154 0 L 124 0 L 124 23.611 L 62 85 L 0 23.611 L 0 0 Z"
        fill={color}
        fillRule="nonzero"
      />
    </svg>
  );
}

// Notched chevron (top of the logo)
function TopChevron({ h = 85, color = OLIVE, style = {} }) {
  const w = (142 / 85) * h;
  return (
    <svg width={w} height={h} viewBox="0 0 142 85" style={{ display: 'block', ...style }}>
      <path
        d="M 0 0 L 23.667 0 L 71 47.222 L 118.333 0 L 142 0 L 142 23.611 L 113.6 51.944 L 104.133 51.944 L 71 85 L 37.867 51.944 L 28.4 51.944 L 0 23.611 L 0 0 Z"
        fill={color}
        fillRule="nonzero"
      />
    </svg>
  );
}

// The assembled logo. `unit` = height of each chevron band.
// topY / bottomY / bottomX / bottomRot let scenes pull the two apart and animate
// the bottom chevron independently (its "break free" moment).
function MayoraLogo({
  unit = 85,
  color = OLIVE,
  topOpacity = 1,
  bottom = null,   // { dx, dy, rot, scale, opacity } overrides for the bottom chevron
  style = {},
}) {
  const overlap = (24 / 85) * unit;
  const topW = (142 / 85) * unit;
  const botW = (124 / 85) * unit;
  const b = Object.assign({ dx: 0, dy: 0, rot: 0, scale: 1, opacity: 1 }, bottom || {});
  return (
    <div style={{ position: 'relative', width: topW, ...style }}>
      <div data-logo-top style={{ display: 'flex', justifyContent: 'center', opacity: topOpacity }}>
        <TopChevron h={unit} color={color} />
      </div>
      <div data-logo-bottom style={{
        display: 'flex', justifyContent: 'center',
        marginTop: -overlap,
        transform: `translate(${b.dx}px, ${b.dy}px) rotate(${b.rot}deg) scale(${b.scale})`,
        transformOrigin: 'center',
        opacity: b.opacity,
        willChange: 'transform',
      }}>
        <BottomChevron h={unit} color={color} />
      </div>
    </div>
  );
}

function MiniMark({ size = 26, color = '#FAFAF7' }) {
  return <BottomChevron h={size * 0.62} color={color} />;
}

Object.assign(window, { OLIVE, BottomChevron, TopChevron, MayoraLogo, MiniMark });
