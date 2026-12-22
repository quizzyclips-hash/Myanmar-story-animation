import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { DynamicBackgroundConfig, SkyMood } from "../types/scenes";

const INK = "#1B1921";

interface MoodPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  haze: string;
  farTint: string;
  buildingBase: string;
  buildingSide: string;
  windowGlow: string;
  road: string;
  sidewalk: string;
  groundTint: string;
  isNight: boolean;
  isWarm: boolean;
}

const MOOD_PALETTES: Record<SkyMood, MoodPalette> = {
  day: {
    skyTop: "#54A7DE",
    skyMid: "#9DD1EE",
    skyBottom: "#F6E7CB",
    haze: "rgba(255, 244, 218, 0.36)",
    farTint: "#88B4CE",
    buildingBase: "#CBD9E4",
    buildingSide: "#9CB4C7",
    windowGlow: "#E8F4FA",
    road: "#444954",
    sidewalk: "#D8CFC0",
    groundTint: "#9BA3AD",
    isNight: false,
    isWarm: false,
  },
  sunset: {
    skyTop: "#443060",
    skyMid: "#C95E62",
    skyBottom: "#F8BD6E",
    haze: "rgba(255, 178, 92, 0.34)",
    farTint: "#7D4867",
    buildingBase: "#6A3D58",
    buildingSide: "#4B2A42",
    windowGlow: "#FFD27D",
    road: "#3A3342",
    sidewalk: "#9F7B7B",
    groundTint: "#5B4355",
    isNight: false,
    isWarm: true,
  },
  night: {
    skyTop: "#0B1124",
    skyMid: "#192647",
    skyBottom: "#2E3A64",
    haze: "rgba(92, 114, 184, 0.22)",
    farTint: "#202D52",
    buildingBase: "#1C243D",
    buildingSide: "#12182B",
    windowGlow: "#FFD571",
    road: "#1D212C",
    sidewalk: "#3E4354",
    groundTint: "#252938",
    isNight: true,
    isWarm: false,
  },
  indoor: {
    skyTop: "#ECE3D3",
    skyMid: "#E5DAC7",
    skyBottom: "#D5C5AE",
    haze: "rgba(255, 248, 232, 0.32)",
    farTint: "#9EB7C9",
    buildingBase: "#C7D6E1",
    buildingSide: "#A5B8C7",
    windowGlow: "#E5F3FB",
    road: "#6B5E51",
    sidewalk: "#C7B69D",
    groundTint: "#B29C80",
    isNight: false,
    isWarm: true,
  },
};

/* -------------------------------------------------------------------------- */
/* FAR LAYER ASSETS (Myanmar pagoda, Yangon skyline, hills, sky objects)      */
/* -------------------------------------------------------------------------- */

const FarAsset: React.FC<{
  name: string;
  palette: MoodPalette;
  mood: SkyMood;
  frame: number;
  fps: number;
}> = ({ name, palette, mood, frame, fps }) => {
  const key = name.toLowerCase().trim();

  if (key === "sun") {
    const sunY = mood === "sunset" ? 860 : 420;
    const sunX = mood === "sunset" ? 560 : 790;
    const sunColor = mood === "sunset" ? "#FFDA7A" : "#FFF3B0";
    return (
      <g>
        <circle cx={sunX} cy={sunY} r="220" fill={sunColor} opacity="0.16" />
        <circle cx={sunX} cy={sunY} r="145" fill={sunColor} opacity="0.28" />
        <circle cx={sunX} cy={sunY} r="88" fill={sunColor} />
      </g>
    );
  }

  if (key === "moon") {
    return (
      <g transform="translate(905, 250)">
        <circle cx="0" cy="0" r="125" fill="#C7D8FF" opacity="0.14" />
        <circle cx="0" cy="0" r="66" fill="#FFF3C4" />
        <circle cx="24" cy="-12" r="56" fill={palette.skyTop} />
      </g>
    );
  }

  if (key === "stars") {
    const stars = [
      [120, 160, 4], [260, 220, 3], [380, 120, 5], [520, 250, 3],
      [660, 140, 4], [910, 190, 4], [980, 330, 3], [190, 390, 3],
      [440, 350, 4], [610, 400, 3], [860, 430, 4], [310, 490, 3],
    ];
    return (
      <g>
        {stars.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="#FFF7D6"
            opacity={0.45 + 0.5 * Math.sin(frame * 0.08 + i * 1.4)}
          />
        ))}
      </g>
    );
  }

  if (key === "clouds") {
    const drift = ((frame / fps) * 10) % 1400;
    return (
      <g opacity={mood === "night" ? 0.25 : 0.78}>
        <g transform={`translate(${(drift - 220) % 1360}, 320)`}>
          <ellipse cx="0" cy="0" rx="110" ry="34" fill={mood === "sunset" ? "#FFD0A8" : "#FFFFFF"} />
          <ellipse cx="-32" cy="-22" rx="64" ry="28" fill={mood === "sunset" ? "#FFD8B5" : "#FFFFFF"} />
          <ellipse cx="42" cy="-16" rx="52" ry="24" fill={mood === "sunset" ? "#FFC89B" : "#FFFFFF"} />
        </g>
        <g transform={`translate(${((drift + 560) % 1360) - 100}, 490)`}>
          <ellipse cx="0" cy="0" rx="88" ry="28" fill={mood === "sunset" ? "#FFBFA3" : "#FFFFFF"} />
          <ellipse cx="26" cy="-18" rx="48" ry="22" fill={mood === "sunset" ? "#FFCCAF" : "#FFFFFF"} />
        </g>
      </g>
    );
  }

  if (key === "mountains") {
    return (
      <g>
        <path
          d="M-120 1160 L140 820 L380 990 L640 760 L920 960 L1220 790 L1260 1160 Z"
          fill={palette.farTint}
          opacity="0.55"
        />
        <path
          d="M-120 1200 L220 940 L480 1060 L780 900 L1180 1040 L1260 1200 Z"
          fill={palette.farTint}
          opacity="0.82"
        />
      </g>
    );
  }

  if (key === "pagoda") {
    // Shwedagon-inspired shimmering golden stupa silhouette
    const glow = 0.22 + 0.08 * Math.sin((frame / fps) * 2.1);
    return (
      <g transform="translate(720, 1080)">
        {/* Golden aura */}
        <circle cx="0" cy="-270" r="240" fill="#FBBF24" opacity={glow} />
        <circle cx="0" cy="-240" r="145" fill="#FDE047" opacity={glow * 1.1} />
        {/* Base platform terraces */}
        <rect x="-150" y="-42" width="300" height="46" rx="6" fill="#C98A1A" />
        <rect x="-118" y="-82" width="236" height="44" rx="5" fill="#DDA024" />
        <rect x="-86" y="-122" width="172" height="44" rx="4" fill="#EBAD2E" />
        {/* Bell dome */}
        <path
          d="M-76 -122 C-72 -186 -44 -230 -24 -276 L-12 -395 L12 -395 L24 -276 C44 -230 72 -186 76 -122 Z"
          fill="url(#pagoda-gold)"
        />
        {/* Golden rings */}
        <rect x="-24" y="-338" width="48" height="8" rx="4" fill="#FEF08A" />
        <rect x="-18" y="-364" width="36" height="7" rx="3" fill="#FEF08A" />
        {/* Hti spire */}
        <line x1="0" y1="-395" x2="0" y2="-482" stroke="#FEF08A" strokeWidth="7" strokeLinecap="round" />
        <polygon points="-22,-420 0,-468 22,-420" fill="#FDE047" />
        <circle cx="0" cy="-488" r="9" fill="#FFFFFF" />
        {/* Flanking mini stupas */}
        <path d="M-130 -42 L-114 -102 L-98 -42 Z" fill="#DDA024" />
        <path d="M98 -42 L114 -102 L130 -42 Z" fill="#DDA024" />
      </g>
    );
  }

  if (key === "skyline") {
    const blds = [
      [-60, 740, 140, 480],
      [90, 620, 150, 600],
      [255, 790, 115, 430],
      [380, 560, 165, 660],
      [560, 700, 120, 520],
      [810, 640, 150, 580],
      [970, 760, 150, 460],
    ];
    return (
      <g>
        {blds.map(([x, y, w, h], idx) => (
          <g key={idx}>
            <rect x={x} y={y} width={w} height={h} fill={palette.buildingBase} />
            <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} fill={palette.buildingSide} opacity="0.55" />
            {/* Tower roof antenna */}
            {idx % 2 === 1 && (
              <line
                x1={x + w / 2}
                y1={y}
                x2={x + w / 2}
                y2={y - 52}
                stroke={palette.buildingSide}
                strokeWidth="5"
              />
            )}
            {/* Lit windows */}
            {Array.from({ length: 5 }).map((_, row) =>
              Array.from({ length: 2 }).map((__, col) => {
                const lit = (idx + row + col) % 3 !== 0;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={x + 22 + col * 42}
                    y={y + 34 + row * 56}
                    width="22"
                    height="30"
                    rx="3"
                    fill={palette.windowGlow}
                    opacity={palette.isNight ? (lit ? 0.85 : 0.14) : 0.55}
                  />
                );
              })
            )}
          </g>
        ))}
      </g>
    );
  }

  if (key === "office_window" || key === "window") {
    return (
      <g>
        {/* Warm interior wall backdrop surrounding large panoramic window */}
        <rect x="-120" y="-120" width="1320" height="2160" fill={palette.isNight ? "#1E2538" : "#EDE4D5"} />
        {/* Large panoramic floor-to-ceiling window */}
        <g transform="translate(90, 210)">
          <rect
            x="0"
            y="0"
            width="900"
            height="920"
            rx="16"
            fill={mood === "sunset" ? "url(#sunset-win)" : mood === "night" ? "#162040" : "#A9D5EC"}
            stroke="#3B3532"
            strokeWidth="12"
          />
          {/* Mini skyline inside window */}
          <rect x="30" y="560" width="140" height="354" fill={palette.buildingSide} opacity="0.65" />
          <rect x="195" y="420" width="175" height="494" fill={palette.buildingBase} opacity="0.8" />
          <rect x="405" y="510" width="130" height="404" fill={palette.buildingSide} opacity="0.7" />
          <rect x="570" y="380" width="190" height="534" fill={palette.buildingBase} opacity="0.82" />
          <rect x="780" y="530" width="114" height="384" fill={palette.buildingSide} opacity="0.65" />
          {/* Window sun/moon hint */}
          {mood === "sunset" && (
            <circle cx="460" cy="480" r="110" fill="#FFE08C" opacity="0.75" />
          )}
          {/* Mullions */}
          <line x1="300" y1="0" x2="300" y2="920" stroke="#3B3532" strokeWidth="10" />
          <line x1="600" y1="0" x2="600" y2="920" stroke="#3B3532" strokeWidth="10" />
          <line x1="0" y1="500" x2="900" y2="500" stroke="#3B3532" strokeWidth="10" />
          {/* Diagonal glass sheen */}
          <polygon points="40,0 210,0 0,340 0,140" fill="#FFFFFF" opacity="0.16" />
        </g>
      </g>
    );
  }

  if (key === "brick_wall") {
    return (
      <g>
        <rect x="-120" y="-120" width="1320" height="1620" fill="url(#dyn-brick)" />
      </g>
    );
  }

  // Graceful procedural fallback silhouette for any custom far element
  return null;
};

/* -------------------------------------------------------------------------- */
/* MID LAYER ASSETS (office, teashop, shop_row, hospital, apartment, trees)   */
/* -------------------------------------------------------------------------- */

const MidAsset: React.FC<{
  name: string;
  palette: MoodPalette;
  mood: SkyMood;
  frame: number;
  fps: number;
}> = ({ name, palette, mood, frame, fps }) => {
  const key = name.toLowerCase().trim();

  if (key === "shop_row") {
    const shops = [
      { x: -60, w: 280, roof: "#D95D48", wall: "#F7DEC3", label: "PHARMACY" },
      { x: 225, w: 270, roof: "#3B8EA5", wall: "#EFE6D5", label: "MINI MART" },
      { x: 500, w: 290, roof: "#E6A532", wall: "#FCE9CC", label: "CAFE" },
      { x: 795, w: 340, roof: "#4B8F6C", wall: "#E4EFE7", label: "MOBILE" },
    ];
    return (
      <g transform="translate(0, 960)">
        {shops.map((s, idx) => (
          <g key={idx}>
            {/* Two-story Myanmar colonial shophouse */}
            <rect
              x={s.x}
              y="0"
              width={s.w}
              height="400"
              fill={palette.isNight ? "#2B3246" : s.wall}
              stroke={INK}
              strokeWidth="4"
            />
            {/* Awning */}
            <polygon
              points={`${s.x - 6},210 ${s.x + s.w + 6},210 ${s.x + s.w + 18},254 ${s.x - 18},254`}
              fill={s.roof}
              stroke={INK}
              strokeWidth="4"
            />
            {/* Signboard */}
            <rect
              x={s.x + 28}
              y="156"
              width={s.w - 56}
              height="44"
              rx="6"
              fill={palette.isNight ? "#FFD460" : s.roof}
              stroke={INK}
              strokeWidth="3"
            />
            {/* Upstairs windows */}
            <rect
              x={s.x + 36}
              y="48"
              width="68"
              height="82"
              rx="4"
              fill={palette.windowGlow}
              opacity={palette.isNight ? 0.85 : 0.72}
              stroke={INK}
              strokeWidth="3"
            />
            <rect
              x={s.x + s.w - 104}
              y="48"
              width="68"
              height="82"
              rx="4"
              fill={palette.windowGlow}
              opacity={palette.isNight ? 0.5 : 0.72}
              stroke={INK}
              strokeWidth="3"
            />
            {/* Glowing storefront glass */}
            <rect
              x={s.x + 30}
              y="266"
              width={s.w - 60}
              height="128"
              rx="4"
              fill={palette.isNight ? "#FFDC85" : "#D6EAF2"}
              opacity={palette.isNight ? 0.72 : 0.88}
              stroke={INK}
              strokeWidth="3"
            />
          </g>
        ))}
      </g>
    );
  }

  if (key === "teashop") {
    return (
      <g transform="translate(80, 960)">
        {/* Main Myanmar roadside teashop structure */}
        <rect
          x="0"
          y="30"
          width="920"
          height="370"
          fill={palette.isNight ? "#2D2A3C" : "#F5DFC2"}
          stroke={INK}
          strokeWidth="5"
        />
        {/* Striped awning */}
        <g>
          {Array.from({ length: 10 }).map((_, i) => (
            <rect
              key={i}
              x={-16 + i * 95}
              y="0"
              width="95"
              height="68"
              fill={i % 2 === 0 ? "#D94E3B" : "#FFF6E5"}
              stroke={INK}
              strokeWidth="3.5"
            />
          ))}
        </g>
        {/* Warm teashop signboard */}
        <rect
          x="210"
          y="88"
          width="500"
          height="84"
          rx="12"
          fill="#224C3C"
          stroke="#FBBF24"
          strokeWidth="6"
        />
        <text
          x="460"
          y="144"
          textAnchor="middle"
          fill="#FEF08A"
          fontSize="44"
          fontWeight="800"
        >
          လက်ဖက်ရည်ဆိုင်
        </text>
        {/* Counter & warm interior glow */}
        <rect
          x="70"
          y="214"
          width="780"
          height="140"
          rx="8"
          fill={mood === "sunset" || mood === "night" ? "#FFCC70" : "#FFE7BC"}
          opacity="0.72"
          stroke={INK}
          strokeWidth="4"
        />
        {/* Hanging steel kettles / tea jars */}
        <circle cx="190" cy="245" r="22" fill="#E2E8F0" stroke={INK} strokeWidth="3.5" />
        <rect x="240" y="228" width="38" height="46" rx="6" fill="#D97706" stroke={INK} strokeWidth="3.5" />
        <rect x="292" y="232" width="34" height="42" rx="6" fill="#DC2626" stroke={INK} strokeWidth="3.5" />
        {/* Wooden counter bar */}
        <rect x="52" y="310" width="816" height="90" fill="#8D5B3E" stroke={INK} strokeWidth="4" />
        {/* Red plastic Myanmar teashop stools */}
        {[140, 320, 620, 780].map((sx, idx) => (
          <g key={idx} transform={`translate(${sx}, 372)`}>
            <rect x="-26" y="0" width="52" height="14" rx="4" fill="#DC2626" stroke={INK} strokeWidth="3" />
            <line x1="-18" y1="14" x2="-24" y2="54" stroke="#B91C1C" strokeWidth="7" strokeLinecap="round" />
            <line x1="18" y1="14" x2="24" y2="54" stroke="#B91C1C" strokeWidth="7" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }

  if (key === "hospital") {
    return (
      <g transform="translate(140, 810)">
        <rect x="0" y="40" width="800" height="510" rx="14" fill="#F4F7FB" stroke={INK} strokeWidth="5" />
        {/* Hospital teal roof accent */}
        <rect x="-12" y="18" width="824" height="46" rx="8" fill="#0EA5A4" stroke={INK} strokeWidth="5" />
        {/* Giant glowing red cross emblem */}
        <circle cx="400" cy="145" r="56" fill="#FFFFFF" stroke="#DC2626" strokeWidth="7" />
        <rect x="382" y="108" width="36" height="74" rx="4" fill="#DC2626" />
        <rect x="363" y="127" width="74" height="36" rx="4" fill="#DC2626" />
        {/* Glass entrance */}
        <rect x="270" y="340" width="260" height="210" fill="#BAE6FD" stroke={INK} strokeWidth="5" />
        <line x1="400" y1="340" x2="400" y2="550" stroke={INK} strokeWidth="5" />
        {/* Side windows */}
        {[65, 160, 580, 675].map((wx, i) => (
          <rect key={i} x={wx} y="240" width="66" height="90" rx="5" fill="#CFEAFE" stroke={INK} strokeWidth="3.5" />
        ))}
      </g>
    );
  }

  if (key === "apartment") {
    return (
      <g transform="translate(-40, 620)">
        {/* Yangon multi-story apartments */}
        <rect x="40" y="40" width="420" height="720" fill={palette.isNight ? "#212B44" : "#E5CCB0"} stroke={INK} strokeWidth="4" />
        <rect x="640" y="120" width="480" height="640" fill={palette.isNight ? "#1D263E" : "#C7D8D6"} stroke={INK} strokeWidth="4" />
        {/* Water tanks on roof */}
        <rect x="110" y="-16" width="74" height="56" rx="8" fill="#0F766E" stroke={INK} strokeWidth="3.5" />
        <rect x="210" y="2" width="54" height="38" rx="6" fill="#1D4ED8" stroke={INK} strokeWidth="3.5" />
        {/* Balcony rows + warm lit windows */}
        {Array.from({ length: 5 }).map((_, row) => (
          <g key={`apt-l-${row}`}>
            <rect x="74" y={92 + row * 124} width="352" height="16" rx="3" fill={palette.isNight ? "#13192B" : "#BFA589"} />
            {[94, 210, 326].map((wx, col) => (
              <rect
                key={col}
                x={wx}
                y={108 + row * 124}
                width="76"
                height="72"
                rx="4"
                fill={palette.windowGlow}
                opacity={palette.isNight ? ((row + col) % 2 === 0 ? 0.88 : 0.16) : 0.6}
              />
            ))}
          </g>
        ))}
        {Array.from({ length: 4 }).map((_, row) => (
          <g key={`apt-r-${row}`}>
            <rect x="680" y={180 + row * 128} width="390" height="16" rx="3" fill={palette.isNight ? "#101626" : "#9BB2B0"} />
            {[708, 840, 972].map((wx, col) => (
              <rect
                key={col}
                x={wx}
                y={196 + row * 128}
                width="76"
                height="76"
                rx="4"
                fill={palette.windowGlow}
                opacity={palette.isNight ? ((row * 2 + col) % 3 === 0 ? 0.86 : 0.16) : 0.58}
              />
            ))}
          </g>
        ))}
      </g>
    );
  }

  if (key === "office") {
    return (
      <g>
        {/* Modern glass partition & floor */}
        <rect x="-120" y="1280" width="1320" height="700" fill={mood === "sunset" ? "#6C5663" : "#BFA98B"} />
        <rect x="-120" y="1256" width="1320" height="28" fill="#463E3A" />
        {/* Warm hanging pendant lamps */}
        {[240, 540, 840].map((lx, i) => (
          <g key={i}>
            <line x1={lx} y1="-40" x2={lx} y2="180" stroke="#2D2926" strokeWidth="5" />
            <path d={`M${lx - 42} 212 L${lx + 42} 212 L${lx + 24} 176 L${lx - 24} 176 Z`} fill="#2D2926" />
            <circle cx={lx} cy="218" r="14" fill="#FDE68A" />
            <polygon
              points={`${lx - 38},218 ${lx + 38},218 ${lx + 150},560 ${lx - 150},560`}
              fill="#FDE68A"
              opacity={mood === "sunset" ? 0.11 : 0.08}
            />
          </g>
        ))}
      </g>
    );
  }

  if (key === "whiteboard") {
    return (
      <g transform="translate(70, 870)">
        <rect x="0" y="0" width="320" height="210" rx="12" fill="#FFFFFF" stroke="#3B3532" strokeWidth="7" opacity="0.92" />
        <path d="M36 160 L108 118 L174 134 L276 64" stroke="#E0644E" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="34" y1="176" x2="286" y2="176" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }

  if (key === "clock") {
    const angle = (frame / fps) * 8;
    return (
      <g transform="translate(860, 740)">
        <circle cx="0" cy="0" r="68" fill="#FFFFFF" stroke="#3B3532" strokeWidth="8" opacity="0.95" />
        <line x1="0" y1="0" x2="22" y2="-16" stroke="#3B3532" strokeWidth="6" strokeLinecap="round" />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="-40"
          stroke="#E0644E"
          strokeWidth="5"
          strokeLinecap="round"
          transform={`rotate(${angle})`}
        />
        <circle cx="0" cy="0" r="7" fill="#3B3532" />
      </g>
    );
  }

  if (key === "trees") {
    return (
      <g>
        {[40, 1020].map((tx, i) => (
          <g key={i} transform={`translate(${tx}, 980)`}>
            <rect x="-18" y="130" width="36" height="260" fill="#5D4037" />
            <circle cx="0" cy="80" r="110" fill={palette.isNight ? "#1E3F35" : "#3E7E5B"} />
            <circle cx="-68" cy="110" r="76" fill={palette.isNight ? "#18332B" : "#4E946C"} />
            <circle cx="72" cy="110" r="72" fill={palette.isNight ? "#224A3E" : "#346B4D"} />
          </g>
        ))}
      </g>
    );
  }

  if (key === "street_lamps") {
    return (
      <g>
        {[170, 910].map((lx, i) => (
          <g key={i} transform={`translate(${lx}, 840)`}>
            <rect x="-7" y="0" width="14" height="530" fill="#2A2D36" />
            <path d="M0 16 Q0 -18 52 -12" stroke="#2A2D36" strokeWidth="10" fill="none" strokeLinecap="round" />
            <ellipse cx="54" cy="-8" rx="22" ry="9" fill="#FFF3B0" />
            {(palette.isNight || mood === "sunset") && (
              <polygon
                points="34,-4 74,-4 170,530 -60,530"
                fill="#FFD97D"
                opacity={palette.isNight ? 0.16 : 0.09}
              />
            )}
          </g>
        ))}
      </g>
    );
  }

  return null;
};

/* -------------------------------------------------------------------------- */
/* MOVING OBJECTS (YBS bus, cars, motorcycles, birds, rain)                   */
/* -------------------------------------------------------------------------- */

const MovingLayer: React.FC<{
  objects: string[];
  palette: MoodPalette;
  mood: SkyMood;
  frame: number;
  fps: number;
}> = ({ objects, palette, mood, frame, fps }) => {
  const secs = frame / fps;

  return (
    <g>
      {objects.map((raw, idx) => {
        const key = raw.toLowerCase().trim();

        if (key === "ybs") {
          // Iconic Yangon YBS yellow-orange bus rolling right-to-left
          const busX = 1280 - ((secs * 185 + idx * 420) % 1920);
          return (
            <g key={`ybs-${idx}`} transform={`translate(${busX}, 1218)`}>
              {/* Wheels */}
              <circle cx="88" cy="148" r="28" fill="#18181B" />
              <circle cx="88" cy="148" r="12" fill="#94A3B8" />
              <circle cx="306" cy="148" r="28" fill="#18181B" />
              <circle cx="306" cy="148" r="12" fill="#94A3B8" />
              {/* Bus body */}
              <rect x="0" y="0" width="390" height="142" rx="18" fill="#F59E0B" stroke={INK} strokeWidth="5" />
              <rect x="0" y="96" width="390" height="24" fill="#D97706" />
              {/* Windows */}
              <rect x="14" y="20" width="76" height="62" rx="8" fill="#CFEAFE" stroke={INK} strokeWidth="4" />
              <rect x="104" y="20" width="72" height="58" rx="6" fill="#CFEAFE" stroke={INK} strokeWidth="3.5" />
              <rect x="190" y="20" width="72" height="58" rx="6" fill="#CFEAFE" stroke={INK} strokeWidth="3.5" />
              <rect x="276" y="20" width="72" height="58" rx="6" fill="#CFEAFE" stroke={INK} strokeWidth="3.5" />
              {/* YBS badge */}
              <rect x="146" y="98" width="98" height="26" rx="6" fill="#1E1B18" />
              <text x="195" y="118" textAnchor="middle" fill="#FDE047" fontSize="18" fontWeight="800">
                YBS 21
              </text>
              {/* Headlight beam at night/sunset */}
              {(palette.isNight || mood === "sunset") && (
                <polygon points="0,118 -210,82 -210,164 0,136" fill="#FEF08A" opacity="0.28" />
              )}
              <circle cx="8" cy="124" r="7" fill="#FEF08A" />
            </g>
          );
        }

        if (key === "car") {
          const carX = -320 + ((secs * 260 + idx * 540) % 1760);
          return (
            <g key={`car-${idx}`} transform={`translate(${carX}, 1300)`}>
              {/* Headlight beam */}
              {(palette.isNight || mood === "sunset") && (
                <polygon points="210,48 390,18 390,82 210,64" fill="#FEF08A" opacity="0.28" />
              )}
              {/* Car body */}
              <path
                d="M16 42 L48 8 L142 8 L178 42 L212 46 L212 74 L8 74 L8 46 Z"
                fill={palette.isNight ? "#E2E8F0" : "#E0644E"}
                stroke={INK}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <path d="M56 16 L134 16 L160 40 L34 40 Z" fill="#9DD1EE" stroke={INK} strokeWidth="3" />
              <circle cx="52" cy="76" r="17" fill="#18181B" />
              <circle cx="164" cy="76" r="17" fill="#18181B" />
              <circle cx="206" cy="56" r="6" fill="#FEF08A" />
            </g>
          );
        }

        if (key === "motorcycle") {
          const motoX = 1240 - ((secs * 340 + idx * 360) % 1620);
          return (
            <g key={`moto-${idx}`} transform={`translate(${motoX}, 1318)`}>
              {(palette.isNight || mood === "sunset") && (
                <polygon points="4,24 -130,0 -130,52 4,38" fill="#FEF08A" opacity="0.25" />
              )}
              <circle cx="16" cy="54" r="18" fill="#18181B" />
              <circle cx="88" cy="54" r="18" fill="#18181B" />
              <path d="M18 46 L36 16 L70 30 L88 46 Z" fill="#3B82F6" stroke={INK} strokeWidth="4" />
              {/* Rider silhouette */}
              <circle cx="56" cy="-6" r="14" fill="#1E293B" />
              <path d="M40 8 L66 10 L76 34 L38 30 Z" fill="#1E293B" />
            </g>
          );
        }

        if (key === "birds") {
          const birdX = ((secs * 58) % 1300) - 100;
          const flap = Math.sin(secs * 10) * 6;
          return (
            <g key={`birds-${idx}`} stroke={mood === "sunset" ? "#3B1F3A" : "#334155"} strokeWidth="4" fill="none" strokeLinecap="round">
              <path d={`M${birdX} 340 Q${birdX + 12} ${328 + flap} ${birdX + 24} 340 Q${birdX + 36} ${328 + flap} ${birdX + 48} 340`} />
              <path d={`M${birdX + 68} 302 Q${birdX + 78} ${292 - flap} ${birdX + 88} 302 Q${birdX + 98} ${292 - flap} ${birdX + 108} 302`} />
              <path d={`M${birdX - 48} 376 Q${birdX - 38} ${368 + flap} ${birdX - 28} 376 Q${birdX - 18} ${368 + flap} ${birdX - 8} 376`} />
            </g>
          );
        }

        if (key === "rain") {
          return (
            <g key={`rain-${idx}`} stroke="#CBE5FF" strokeWidth="3" opacity="0.45" strokeLinecap="round">
              {Array.from({ length: 28 }).map((_, i) => {
                const rx = ((i * 83 + frame * 9) % 1200) - 60;
                const ry = ((i * 173 + frame * 42) % 2000) - 60;
                return <line key={i} x1={rx} y1={ry} x2={rx - 18} y2={ry + 62} />;
              })}
            </g>
          );
        }

        return null;
      })}
    </g>
  );
};

/* -------------------------------------------------------------------------- */
/* NEAR FOREGROUND LAYER (road, sidewalk, leaves, desk, table, bokeh)         */
/* -------------------------------------------------------------------------- */

const NearAsset: React.FC<{
  name: string;
  palette: MoodPalette;
  mood: SkyMood;
  frame: number;
  fps: number;
}> = ({ name, palette, mood, frame, fps }) => {
  const key = name.toLowerCase().trim();

  if (key === "road") {
    return (
      <g>
        <rect x="-160" y="1356" width="1400" height="600" fill={palette.road} />
        {/* Animated perspective dashed center line */}
        <g stroke={palette.isNight ? "#FDE047" : "#F8FAFC"} strokeWidth="10" strokeLinecap="round" opacity="0.72">
          {Array.from({ length: 8 }).map((_, i) => {
            const x = -120 + i * 200;
            return <line key={i} x1={x} y1="1450" x2={x + 96} y2="1450" />;
          })}
        </g>
      </g>
    );
  }

  if (key === "sidewalk") {
    return (
      <g>
        <rect x="-160" y="1332" width="1400" height="44" fill={palette.sidewalk} />
        <rect x="-160" y="1364" width="1400" height="14" fill={palette.groundTint} />
      </g>
    );
  }

  if (key === "desk_edge") {
    return (
      <g>
        <rect x="-120" y="1530" width="1320" height="450" fill={mood === "sunset" ? "#4F3735" : "#8F6647"} stroke={INK} strokeWidth="6" />
        {/* Laptop corner peek left */}
        <polygon points="-20,1550 220,1550 260,1660 -20,1660" fill="#334155" stroke={INK} strokeWidth="5" />
      </g>
    );
  }

  if (key === "table") {
    return (
      <g>
        <rect x="-100" y="1520" width="1280" height="460" fill="#6F4B36" stroke={INK} strokeWidth="6" />
        {/* Cute Myanmar tea cup on table edge */}
        <g transform="translate(150, 1468)">
          <ellipse cx="0" cy="48" rx="44" ry="12" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
          <path d="M-28 0 L28 0 L22 44 L-22 44 Z" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
          <ellipse cx="0" cy="2" rx="26" ry="7" fill="#C97F42" />
        </g>
      </g>
    );
  }

  if (key === "plant") {
    const sway = Math.sin((frame / fps) * 1.4) * 3;
    return (
      <g transform={`translate(-35, 1480) rotate(${sway})`}>
        <path d="M0 160 C20 30 90 -30 155 20 C110 80 70 150 20 220 Z" fill={palette.isNight ? "#16382E" : "#2D6A4F"} opacity="0.88" />
        <path d="M-20 220 C50 110 150 85 210 140 C150 190 80 240 10 290 Z" fill={palette.isNight ? "#1E4B3E" : "#40916C"} opacity="0.85" />
      </g>
    );
  }

  if (key === "bokeh" || key === "lamp_glow") {
    const orbs = [
      [140, 260, 74, "#FFD166", 0.22],
      [940, 340, 96, "#FF9F1C", 0.18],
      [210, 780, 56, "#FFE66D", 0.16],
      [880, 1180, 112, "#FBBF24", 0.16],
      [110, 1340, 88, "#F472B6", 0.14],
      [990, 1480, 76, "#60A5FA", 0.15],
    ] as const;
    return (
      <g>
        {orbs.map(([cx, cy, r, color, baseOp], i) => (
          <circle
            key={i}
            cx={cx + Math.sin((frame / fps) * 0.6 + i) * 20}
            cy={cy + Math.cos((frame / fps) * 0.5 + i) * 16}
            r={r}
            fill={color}
            opacity={baseOp + 0.06 * Math.sin((frame / fps) * 1.4 + i)}
          />
        ))}
      </g>
    );
  }

  return null;
};

/* -------------------------------------------------------------------------- */
/* MAIN 2.5D PARALLAX BACKGROUND ENGINE                                       */
/* -------------------------------------------------------------------------- */

export interface Background25DProps {
  config: DynamicBackgroundConfig;
}

export const Background25D: React.FC<Background25DProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const palette = MOOD_PALETTES[config.sky_mood] ?? MOOD_PALETTES.day;

  const cam = config.camera ?? {};
  const zoomFrom = cam.zoomFrom ?? 1.0;
  const zoomTo = cam.zoomTo ?? 1.1;
  const panXFrom = cam.panXFrom ?? -24;
  const panXTo = cam.panXTo ?? 24;
  const panYFrom = cam.panYFrom ?? 0;
  const panYTo = cam.panYTo ?? -10;

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const zoom = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const panX = interpolate(progress, [0, 1], [panXFrom, panXTo]);
  const panY = interpolate(progress, [0, 1], [panYFrom, panYTo]);

  // Distinct Parallax speeds + Depth-of-Field blur per layer
  const farScale = 1.02 + (zoom - 1) * 0.25;
  const farX = panX * 0.22;
  const farY = panY * 0.2;

  const midScale = 1.02 + (zoom - 1) * 0.6;
  const midX = panX * 0.58;
  const midY = panY * 0.5;

  const nearScale = 1.02 + (zoom - 1) * 1.12;
  const nearX = panX * 1.15;
  const nearY = panY * 1.0;

  return (
    <AbsoluteFill
      className="overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${palette.skyTop} 0%, ${palette.skyMid} 52%, ${palette.skyBottom} 100%)`,
      }}
    >
      {/* Shared SVG gradient definitions */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="pagoda-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="sunset-win" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5C3D70" />
            <stop offset="55%" stopColor="#DE6D5E" />
            <stop offset="100%" stopColor="#F9C676" />
          </linearGradient>
          <pattern id="dyn-brick" width="220" height="110" patternUnits="userSpaceOnUse">
            <rect width="220" height="110" fill="#EAD4B8" />
            <rect x="6" y="6" width="98" height="44" rx="7" fill="#DCA782" />
            <rect x="116" y="6" width="98" height="44" rx="7" fill="#D29771" />
            <rect x="-48" y="60" width="98" height="44" rx="7" fill="#D69C75" />
            <rect x="62" y="60" width="98" height="44" rx="7" fill="#E0AF8A" />
            <rect x="172" y="60" width="98" height="44" rx="7" fill="#D49A74" />
          </pattern>
        </defs>
      </svg>

      {/* LAYER 1: FAR (slowest parallax + gentle Depth-of-Field blur) */}
      <AbsoluteFill
        style={{
          scale: `${farScale}`,
          translate: `${farX}px ${farY}px`,
          filter: "blur(2px)",
          transformOrigin: "center center",
        }}
      >
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <clipPath id="office-window-clip">
              <rect x="90" y="210" width="900" height="920" rx="16" />
            </clipPath>
          </defs>
          {config.far_elements.includes("office_window") || config.far_elements.includes("window") ? (
            <>
              <FarAsset name="office_window" palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
              <g clipPath="url(#office-window-clip)">
                {config.far_elements
                  .filter((el) => el !== "office_window" && el !== "window")
                  .map((el, i) => (
                    <FarAsset key={`${el}-${i}`} name={el} palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
                  ))}
              </g>
              {/* Crisp foreground window frame & mullions over clipped city view */}
              <g transform="translate(90, 210)" fill="none" stroke="#3B3532">
                <rect x="0" y="0" width="900" height="920" rx="16" strokeWidth="14" />
                <line x1="300" y1="0" x2="300" y2="920" strokeWidth="10" />
                <line x1="600" y1="0" x2="600" y2="920" strokeWidth="10" />
                <line x1="0" y1="500" x2="900" y2="500" strokeWidth="10" />
              </g>
            </>
          ) : (
            config.far_elements.map((el, i) => (
              <FarAsset key={`${el}-${i}`} name={el} palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
            ))
          )}
        </svg>
      </AbsoluteFill>

      {/* Atmospheric depth haze between far & mid */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent 35%, ${palette.haze} 70%, transparent 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* LAYER 2: MID (medium parallax + subtle DoF blur) */}
      <AbsoluteFill
        style={{
          scale: `${midScale}`,
          translate: `${midX}px ${midY}px`,
          filter: "blur(0.6px)",
          transformOrigin: "center center",
        }}
      >
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          {config.mid_elements.map((el, i) => (
            <MidAsset key={`${el}-${i}`} name={el} palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
          ))}
        </svg>
      </AbsoluteFill>

      {/* LAYER 3: NEAR FOREGROUND + MOVING VEHICLES (fastest parallax) */}
      <AbsoluteFill
        style={{
          scale: `${nearScale}`,
          translate: `${nearX}px ${nearY}px`,
          transformOrigin: "center center",
        }}
      >
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          {/* Render road & sidewalk underneath moving objects */}
          {config.near_elements
            .filter((el) => el === "road" || el === "sidewalk")
            .map((el, i) => (
              <NearAsset key={`ground-${el}-${i}`} name={el} palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
            ))}
          {/* Moving vehicles / rain / birds */}
          {config.moving_objects && config.moving_objects.length > 0 && (
            <MovingLayer objects={config.moving_objects} palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
          )}
          {/* Foreground framing objects (desk_edge, table, plant, bokeh) */}
          {config.near_elements
            .filter((el) => el !== "road" && el !== "sidewalk")
            .map((el, i) => (
              <NearAsset key={`fg-${el}-${i}`} name={el} palette={palette} mood={config.sky_mood} frame={frame} fps={fps} />
            ))}
        </svg>
      </AbsoluteFill>

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 48%, rgba(8, 10, 18, 0.34) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
