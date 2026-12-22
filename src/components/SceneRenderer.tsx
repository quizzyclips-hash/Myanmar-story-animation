import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { RELIABLE_MYANMAR_FONT } from "../lib/fonts";
import type {
  CharacterRole,
  CharacterTalkScene,
  ChatMessage,
  ChatUIScene,
  DialogueScene,
  InfoCardItem,
  InfoCardScene,
  StoryScene,
} from "../types/scenes";
import { SceneBackdrop } from "./Backgrounds";
import { Character } from "./Character";

const INK = "#1E1B18";

const ROLE_COLORS: Record<CharacterRole, { bg: string; label: string }> = {
  narrator: { bg: "#E0644E", label: "Jujue" },
  boss: { bg: "#1F324E", label: "Boss" },
  employee: { bg: "#3E92A3", label: "Employee" },
};

/* -------------------------------------------------------------------------- */
/* Shared UI Chrome: Top Topic Badge + Bottom Black Caption Box               */
/* -------------------------------------------------------------------------- */

const TopicBadge: React.FC<{ seriesTitle: string; badge?: string }> = ({
  seriesTitle,
  badge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  return (
    <div
      className="absolute left-0 right-0 flex flex-col items-center gap-4 px-10 z-30"
      style={{
        top: 96,
        scale: `${0.85 + 0.15 * pop}`,
        opacity: Math.min(1, pop * 1.4),
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      {/* Brand Sticker */}
      <div
        className="inline-flex items-center gap-3 rounded-full px-7 py-2.5 text-[30px] font-extrabold text-zinc-950"
        style={{
          backgroundColor: "#FBBF24",
          border: `5px solid ${INK}`,
          boxShadow: `6px 6px 0px ${INK}`,
        }}
      >
        <span className="inline-block h-4 w-4 rounded-full bg-rose-500 border-2 border-zinc-900" />
        <span>{seriesTitle}</span>
      </div>

      {/* Topic Pill */}
      {badge && (
        <div
          className="rounded-2xl px-8 py-3 text-[34px] font-bold text-white text-center"
          style={{
            backgroundColor: "#1E1B18",
            boxShadow: `0px 8px 24px rgba(0,0,0,0.22)`,
          }}
        >
          {badge}
        </div>
      )}
    </div>
  );
};

const HighlightedMyanmarText: React.FC<{
  text: string;
  highlight?: string;
}> = ({ text, highlight }) => {
  if (!highlight || !text.includes(highlight)) {
    return <>{text}</>;
  }
  const parts = text.split(highlight);
  return (
    <>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span style={{ color: "#FCD34D" }}>{highlight}</span>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

const CaptionBox: React.FC<{
  caption: string;
  highlight?: string;
  speakerLabel?: string;
}> = ({ caption, highlight, speakerLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  return (
    <div
      className="absolute left-0 right-0 flex justify-center px-12 z-40"
      style={{
        bottom: 132,
        translate: `0px ${(1 - enter) * 36}px`,
        opacity: enter,
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      <div
        className="w-full rounded-3xl px-10 py-7 text-center relative"
        style={{
          backgroundColor: "rgba(15, 15, 18, 0.94)",
          border: "4px solid #FBBF24",
          boxShadow: "0px 14px 36px rgba(0,0,0,0.4)",
        }}
      >
        {speakerLabel && (
          <div
            className="absolute -top-6 left-10 rounded-full px-5 py-1 text-[26px] font-bold text-zinc-950"
            style={{
              backgroundColor: "#FBBF24",
              border: `4px solid ${INK}`,
            }}
          >
            {speakerLabel}
          </div>
        )}
        <p
          className="text-[37px] font-bold text-white"
          style={{
            lineHeight: 1.58,
            letterSpacing: "0.01em",
            textShadow: "0 2px 6px rgba(0,0,0,0.45)",
          }}
        >
          <HighlightedMyanmarText text={caption} highlight={highlight} />
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Mini SVG Avatar for Viber/Messenger Chat Header                            */
/* -------------------------------------------------------------------------- */

const MiniAvatar: React.FC<{ role: CharacterRole }> = ({ role }) => {
  const skin = role === "boss" ? "#EAB992" : "#F4C9A5";
  const hair = role === "boss" ? "#252932" : "#2D2120";
  const shirt =
    role === "boss" ? "#1F324E" : role === "narrator" ? "#E0644E" : "#3E92A3";

  return (
    <svg viewBox="0 0 80 80" width="76" height="76">
      <circle cx="40" cy="40" r="38" fill="#FDE68A" stroke={INK} strokeWidth="4" />
      <clipPath id={`avatar-clip-${role}`}>
        <circle cx="40" cy="40" r="35" />
      </clipPath>
      <g clipPath={`url(#avatar-clip-${role})`}>
        <ellipse cx="40" cy="74" rx="26" ry="22" fill={shirt} stroke={INK} strokeWidth="3.5" />
        <circle cx="40" cy="36" r="18" fill={skin} stroke={INK} strokeWidth="3.5" />
        <path
          d="M22 32 C22 14 58 14 58 32 C50 22 30 22 22 32 Z"
          fill={hair}
          stroke={INK}
          strokeWidth="3"
        />
        <circle cx="34" cy="36" r="2.5" fill={INK} />
        <circle cx="46" cy="36" r="2.5" fill={INK} />
        <path d="M34 44 Q40 49 46 44" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. character_talk Layout                                                   */
/* -------------------------------------------------------------------------- */

const CharacterTalkLayout: React.FC<{
  scene: CharacterTalkScene;
  seriesTitle: string;
}> = ({ scene, seriesTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bubblePop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const roleStyle = ROLE_COLORS[scene.character];

  return (
    <AbsoluteFill>
      <SceneBackdrop variant={scene.background ?? "brick"} />
      <TopicBadge seriesTitle={seriesTitle} badge={scene.topicBadge} />

      {/* Comic quote bubble */}
      {scene.quoteBubble && (
        <div
          className="absolute left-0 right-0 flex justify-center z-20 px-14"
          style={{
            top: 390,
            scale: `${0.7 + 0.3 * bubblePop}`,
            opacity: bubblePop,
            fontFamily: RELIABLE_MYANMAR_FONT,
          }}
        >
          <div
            className="relative rounded-[44px] bg-white px-12 py-8 text-center"
            style={{
              border: `6px solid ${INK}`,
              boxShadow: `10px 10px 0px ${INK}`,
              maxWidth: 760,
            }}
          >
            <p
              className="text-[46px] font-extrabold text-zinc-900 whitespace-pre-line"
              style={{ lineHeight: 1.48 }}
            >
              “{scene.quoteBubble}”
            </p>
            {/* Bubble tail */}
            <div
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 h-12 w-12 rotate-45 bg-white"
              style={{
                borderRight: `6px solid ${INK}`,
                borderBottom: `6px solid ${INK}`,
              }}
            />
          </div>
        </div>
      )}

      {/* Character centered */}
      <div
        className="absolute left-0 right-0 flex flex-col items-center justify-end z-10"
        style={{ bottom: 325 }}
      >
        <Character
          role={scene.character}
          gesture={scene.gesture}
          talking={scene.talking}
          headMotion={scene.headMotion ?? "nod"}
          scale={1.52}
        />
        {scene.characterName && (
          <div
            className="mt-2 rounded-full px-8 py-2 text-[32px] font-extrabold text-white"
            style={{
              backgroundColor: roleStyle.bg,
              border: `5px solid ${INK}`,
              boxShadow: `5px 5px 0px ${INK}`,
              fontFamily: RELIABLE_MYANMAR_FONT,
            }}
          >
            {scene.characterName}
          </div>
        )}
      </div>

      <CaptionBox caption={scene.caption} highlight={scene.captionHighlight} />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. chat_ui Layout (Viber / Messenger Smartphone Screen)                    */
/* -------------------------------------------------------------------------- */

const TypingDots: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  return (
    <div className="flex items-center gap-2.5 px-6 py-4 rounded-3xl rounded-bl-md bg-white border-[4px] border-[#1E1B18] w-fit">
      {[0, 1, 2].map((idx) => {
        const bounce = Math.sin(frame * 0.45 + idx * 1.1) * 5;
        return (
          <span
            key={idx}
            className="inline-block h-4 w-4 rounded-full"
            style={{
              backgroundColor: color,
              translate: `0px ${bounce}px`,
            }}
          />
        );
      })}
    </div>
  );
};

const ChatMessageRow: React.FC<{
  message: ChatMessage;
  isOutgoing: boolean;
  appAccent: string;
}> = ({ message, isOutgoing, appAccent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const typingDur = message.typingDurationFrames ?? 0;
  const showTyping =
    !isOutgoing &&
    typingDur > 0 &&
    frame >= message.appearAtFrame - typingDur &&
    frame < message.appearAtFrame;

  if (showTyping) {
    return (
      <div className="flex justify-start mb-4">
        <TypingDots color={appAccent} />
      </div>
    );
  }

  if (frame < message.appearAtFrame) {
    return null;
  }

  const pop = spring({
    frame: frame - message.appearAtFrame,
    fps,
    config: { damping: 13, stiffness: 170 },
  });

  return (
    <div
      className={`flex flex-col mb-3 ${isOutgoing ? "items-end" : "items-start"}`}
      style={{
        scale: `${0.75 + 0.25 * pop}`,
        opacity: Math.min(1, pop * 1.4),
        transformOrigin: isOutgoing ? "bottom right" : "bottom left",
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      <div
        className={`max-w-[85%] px-6 py-3 text-[29px] font-semibold ${
          isOutgoing
            ? "rounded-[26px] rounded-br-md text-white"
            : "rounded-[26px] rounded-bl-md bg-white text-zinc-900"
        }`}
        style={{
          backgroundColor: isOutgoing ? appAccent : "#FFFFFF",
          border: `4px solid ${INK}`,
          boxShadow: `4px 4px 0px rgba(30,27,24,0.22)`,
          lineHeight: 1.42,
        }}
      >
        {message.text}
      </div>
      <div className="mt-1 flex items-center gap-2 px-2 text-[20px] font-semibold text-zinc-500">
        <span>{message.time}</span>
        {isOutgoing && message.status === "seen" && (
          <span className="font-bold" style={{ color: appAccent }}>
            Seen ✓✓
          </span>
        )}
      </div>
    </div>
  );
};

const ChatUILayout: React.FC<{
  scene: ChatUIScene;
  seriesTitle: string;
}> = ({ scene, seriesTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const isViber = scene.app === "viber";
  const appAccent = isViber ? "#7360F2" : "#0084FF";
  const appName = isViber ? "Viber" : "Messenger";

  return (
    <AbsoluteFill>
      <SceneBackdrop variant={scene.background ?? "brick"} />
      <TopicBadge seriesTitle={seriesTitle} badge={scene.topicBadge} />

      {/* Phone Mockup Frame */}
      <div
        className="absolute left-0 right-0 flex justify-center z-20"
        style={{
          top: 318,
          translate: `0px ${(1 - phoneEnter) * 70}px`,
          scale: `${0.9 + 0.1 * phoneEnter}`,
          fontFamily: RELIABLE_MYANMAR_FONT,
        }}
      >
        <div
          className="w-[820px] h-[1160px] rounded-[56px] bg-zinc-900 p-[16px]"
          style={{
            border: `7px solid ${INK}`,
            boxShadow: `14px 16px 0px ${INK}`,
          }}
        >
          <div className="w-full h-full rounded-[42px] bg-[#EEF1F6] overflow-hidden flex flex-col">
            {/* Status bar & notch */}
            <div
              className="flex items-center justify-between px-9 pt-3 pb-1.5 text-[21px] font-bold text-white"
              style={{ backgroundColor: appAccent }}
            >
              <span>11:36 PM</span>
              <div className="h-6 w-32 rounded-full bg-zinc-900/85" />
              <span>5G • 12%</span>
            </div>

            {/* App Header */}
            <div
              className="flex items-center justify-between px-7 py-3 text-white"
              style={{
                backgroundColor: appAccent,
                borderBottom: `5px solid ${INK}`,
              }}
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <MiniAvatar role={scene.contactRole} />
                  <span className="absolute bottom-1 right-0 h-5 w-5 rounded-full bg-emerald-400 border-[3px] border-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[31px] font-extrabold leading-tight">
                    {scene.chatTitle}
                  </span>
                  <span className="text-[21px] text-white/90 font-medium">
                    {scene.chatSubtitle}
                  </span>
                </div>
              </div>
              <div className="rounded-full bg-white/20 px-4 py-1 text-[21px] font-bold">
                {appName}
              </div>
            </div>

            {/* Messages body */}
            <div className="flex-1 flex flex-col justify-end px-6 py-4 overflow-hidden">
              {scene.messages.map((msg) => (
                <ChatMessageRow
                  key={msg.id}
                  message={msg}
                  isOutgoing={msg.sender === "employee"}
                  appAccent={appAccent}
                />
              ))}
            </div>

            {/* Fake input bar */}
            <div className="flex items-center gap-4 bg-white px-6 py-3 border-t-[4px] border-zinc-200">
              <div className="flex-1 rounded-full bg-zinc-100 px-6 py-2.5 text-[25px] text-zinc-400 font-medium">
                စာရိုက်ရန်...
              </div>
              <div
                className="h-12 w-12 rounded-full flex items-center justify-center text-white text-[24px] font-bold"
                style={{
                  backgroundColor: appAccent,
                  border: `4px solid ${INK}`,
                }}
              >
                ➤
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional reacting character peeking bottom right */}
      {scene.sideReaction && (
        <div
          className="absolute z-30 pointer-events-none"
          style={{
            right: -36,
            bottom: 270,
          }}
        >
          <Character
            role={scene.sideReaction.character}
            gesture={scene.sideReaction.gesture}
            talking={false}
            headMotion="shake"
            scale={0.54}
            flipX
          />
        </div>
      )}

      <CaptionBox caption={scene.caption} highlight={scene.captionHighlight} />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. info_card Layout (Job Post / Payslip / Checklist)                       */
/* -------------------------------------------------------------------------- */

const InfoItemRow: React.FC<{ item: InfoCardItem; isPayslip: boolean }> = ({
  item,
  isPayslip,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < item.appearAtFrame) {
    return null;
  }

  const pop = spring({
    frame: frame - item.appearAtFrame,
    fps,
    config: { damping: 14, stiffness: 155 },
  });

  const palette =
    item.highlight === "bad"
      ? { bg: "#FEE2E2", border: "#DC2626", valueText: "#B91C1C" }
      : item.highlight === "warning"
        ? { bg: "#FEF3C7", border: "#D97706", valueText: "#B45309" }
        : item.highlight === "good"
          ? { bg: "#DCFCE7", border: "#16A34A", valueText: "#15803D" }
          : { bg: "#F4F4F5", border: "#71717A", valueText: "#18181B" };

  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-2xl px-6 py-5 ${
        isPayslip ? "border-b-[3px] border-dashed border-zinc-300 rounded-none bg-transparent px-3" : ""
      }`}
      style={{
        backgroundColor: isPayslip ? "transparent" : palette.bg,
        border: isPayslip ? undefined : `4px solid ${palette.border}`,
        translate: `${(1 - pop) * -40}px 0px`,
        opacity: Math.min(1, pop * 1.4),
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      <div className="flex items-center gap-4 min-w-0">
        {item.icon && <span className="text-[40px] shrink-0">{item.icon}</span>}
        <span className="text-[31px] font-bold text-zinc-800 leading-snug">
          {item.label}
        </span>
      </div>
      <span
        className="text-[28px] font-extrabold text-right shrink-0 whitespace-pre-line"
        style={{ color: palette.valueText, maxWidth: "52%", lineHeight: 1.4 }}
      >
        {item.value}
      </span>
    </div>
  );
};

const InfoCardLayout: React.FC<{
  scene: InfoCardScene;
  seriesTitle: string;
}> = ({ scene, seriesTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const isPayslip = scene.cardVariant === "payslip";
  const lastItemFrame = Math.max(
    0,
    ...scene.items.map((item) => item.appearAtFrame)
  );
  const footerEnter = spring({
    frame: Math.max(0, frame - (lastItemFrame + 35)),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const headerBg =
    scene.cardVariant === "job_post"
      ? "#E0644E"
      : scene.cardVariant === "payslip"
        ? "#1F324E"
        : "#3E92A3";

  return (
    <AbsoluteFill>
      <SceneBackdrop variant={scene.background ?? "warm"} />
      <TopicBadge seriesTitle={seriesTitle} badge={scene.topicBadge} />

      {/* Main Info Card */}
      <div
        className="absolute left-0 right-0 flex justify-center z-20 px-12"
        style={{
          top: 326,
          scale: `${0.88 + 0.12 * cardEnter}`,
          translate: `0px ${(1 - cardEnter) * 60}px`,
          fontFamily: RELIABLE_MYANMAR_FONT,
        }}
      >
        <div
          className={`w-full overflow-hidden ${
            isPayslip ? "bg-[#FFFDF7]" : "bg-white"
          }`}
          style={{
            borderRadius: isPayslip ? "28px 28px 0px 0px" : 36,
            border: `7px solid ${INK}`,
            boxShadow: `14px 14px 0px ${INK}`,
          }}
        >
          {/* Card Header */}
          <div
            className="px-9 py-6 text-white"
            style={{
              backgroundColor: headerBg,
              borderBottom: `6px solid ${INK}`,
            }}
          >
            <div className="inline-block rounded-full bg-amber-300 px-5 py-1 text-[24px] font-black text-zinc-950 border-[3px] border-zinc-950 mb-3">
              {scene.cardTag}
            </div>
            <h2 className="text-[40px] font-extrabold leading-snug">
              {scene.cardTitle}
            </h2>
            {scene.cardSubtitle && (
              <p className="mt-2 text-[26px] font-medium text-white/90 leading-relaxed">
                {scene.cardSubtitle}
              </p>
            )}
          </div>

          {/* Items list */}
          <div className="flex flex-col gap-3.5 px-8 py-6 min-h-[400px]">
            {scene.items.map((item, idx) => (
              <InfoItemRow key={idx} item={item} isPayslip={isPayslip} />
            ))}
          </div>

          {/* Summary Footer */}
          {scene.footerValue && (
            <div
              className="mx-8 mb-7 rounded-2xl px-7 py-5"
              style={{
                backgroundColor: "#FEF08A",
                border: `5px solid ${INK}`,
                scale: `${0.85 + 0.15 * footerEnter}`,
                opacity: Math.min(1, footerEnter * 1.4),
              }}
            >
              {scene.footerLabel && (
                <div className="text-[24px] font-bold text-zinc-700 mb-1">
                  {scene.footerLabel}
                </div>
              )}
              <div className="text-[34px] font-extrabold text-zinc-950 leading-snug pr-16">
                {scene.footerValue}
              </div>
            </div>
          )}

          {/* Perforated receipt edge for payslip */}
          {isPayslip && (
            <div
              className="w-full h-5"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-45deg, #1E1B18 0, #1E1B18 14px, #FFFDF7 14px, #FFFDF7 28px)",
                opacity: 0.25,
              }}
            />
          )}
        </div>
      </div>

      {/* Optional corner character reaction */}
      {scene.cornerCharacter && (
        <div
          className="absolute z-30 pointer-events-none"
          style={{
            right: -6,
            bottom: 274,
          }}
        >
          <Character
            role={scene.cornerCharacter.character}
            gesture={scene.cornerCharacter.gesture}
            talking={false}
            headMotion="shake"
            scale={0.54}
            flipX
          />
        </div>
      )}

      <CaptionBox caption={scene.caption} highlight={scene.captionHighlight} />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. dialogue Layout (Two Characters Facing Each Other)                      */
/* -------------------------------------------------------------------------- */

const DialogueLayout: React.FC<{
  scene: DialogueScene;
  seriesTitle: string;
}> = ({ scene, seriesTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeTurn =
    scene.turns.find(
      (turn) => frame >= turn.startFrame && frame <= turn.endFrame
    ) ??
    scene.turns.find((turn) => frame < turn.startFrame) ??
    scene.turns[scene.turns.length - 1];

  const isLeftActive =
    activeTurn &&
    activeTurn.speaker === scene.leftCharacter.role &&
    frame >= activeTurn.startFrame &&
    frame <= activeTurn.endFrame;
  const isRightActive =
    activeTurn &&
    activeTurn.speaker === scene.rightCharacter.role &&
    frame >= activeTurn.startFrame &&
    frame <= activeTurn.endFrame;

  const bubbleEnter = activeTurn
    ? spring({
        frame: Math.max(0, frame - activeTurn.startFrame),
        fps,
        config: { damping: 12, stiffness: 165 },
      })
    : 0;

  const leftScale = interpolate(isLeftActive ? 1 : 0, [0, 1], [0.96, 1.05]);
  const rightScale = interpolate(isRightActive ? 1 : 0, [0, 1], [0.96, 1.05]);

  return (
    <AbsoluteFill>
      <SceneBackdrop variant={scene.background ?? "office"} />
      <TopicBadge seriesTitle={seriesTitle} badge={scene.topicBadge} />

      {/* Active Speaker Speech Bubble */}
      {activeTurn && frame >= activeTurn.startFrame && (
        <div
          className={`absolute z-30 flex ${
            isLeftActive ? "justify-start pl-12" : "justify-end pr-12"
          } left-0 right-0`}
          style={{
            top: 390,
            scale: `${0.75 + 0.25 * bubbleEnter}`,
            opacity: Math.min(1, bubbleEnter * 1.4),
            transformOrigin: isLeftActive ? "bottom left" : "bottom right",
            fontFamily: RELIABLE_MYANMAR_FONT,
          }}
        >
          <div
            className="relative max-w-[780px] rounded-[40px] bg-white px-10 py-7"
            style={{
              border: `6px solid ${INK}`,
              boxShadow: `10px 10px 0px ${INK}`,
            }}
          >
            <div
              className="inline-block rounded-full px-5 py-1 text-[24px] font-extrabold text-white mb-3"
              style={{ backgroundColor: ROLE_COLORS[activeTurn.speaker].bg }}
            >
              {activeTurn.speakerName}
            </div>
            <p
              className="text-[38px] font-extrabold text-zinc-900 whitespace-pre-line"
              style={{ lineHeight: 1.52 }}
            >
              “{activeTurn.text}”
            </p>
            {/* Pointer tail */}
            <div
              className={`absolute -bottom-7 h-12 w-12 rotate-45 bg-white ${
                isLeftActive ? "left-24" : "right-24"
              }`}
              style={{
                borderRight: `6px solid ${INK}`,
                borderBottom: `6px solid ${INK}`,
              }}
            />
          </div>
        </div>
      )}

      {/* Two Facing Characters */}
      <div
        className="absolute left-0 right-0 flex items-end justify-between px-8 z-20"
        style={{ bottom: 405 }}
      >
        {/* Left Character */}
        <div className="flex flex-col items-center">
          <Character
            role={scene.leftCharacter.role}
            gesture={
              isLeftActive
                ? activeTurn.gesture
                : scene.leftCharacter.defaultGesture
            }
            talking={Boolean(isLeftActive)}
            headMotion={isLeftActive ? activeTurn.headMotion ?? "nod" : "idle"}
            scale={0.94 * leftScale}
            dimmed={!isLeftActive && Boolean(isRightActive)}
          />
          <div
            className="mt-2 rounded-full px-7 py-2 text-[28px] font-extrabold text-white"
            style={{
              backgroundColor: ROLE_COLORS[scene.leftCharacter.role].bg,
              border: `4px solid ${INK}`,
              boxShadow: `4px 4px 0px ${INK}`,
              fontFamily: RELIABLE_MYANMAR_FONT,
            }}
          >
            {scene.leftCharacter.name}
          </div>
        </div>

        {/* Right Character (flipped to face left!) */}
        <div className="flex flex-col items-center">
          <Character
            role={scene.rightCharacter.role}
            gesture={
              isRightActive
                ? activeTurn.gesture
                : scene.rightCharacter.defaultGesture
            }
            talking={Boolean(isRightActive)}
            headMotion={isRightActive ? activeTurn.headMotion ?? "nod" : "idle"}
            scale={0.94 * rightScale}
            flipX
            dimmed={!isRightActive && Boolean(isLeftActive)}
          />
          <div
            className="mt-2 rounded-full px-7 py-2 text-[28px] font-extrabold text-white"
            style={{
              backgroundColor: ROLE_COLORS[scene.rightCharacter.role].bg,
              border: `4px solid ${INK}`,
              boxShadow: `4px 4px 0px ${INK}`,
              fontFamily: RELIABLE_MYANMAR_FONT,
            }}
          >
            {scene.rightCharacter.name}
          </div>
        </div>
      </div>

      <CaptionBox
        caption={
          activeTurn && frame >= activeTurn.startFrame
            ? activeTurn.text.replace(/\n/g, " ")
            : scene.caption
        }
        highlight={scene.captionHighlight}
        speakerLabel={
          activeTurn && frame >= activeTurn.startFrame
            ? activeTurn.speakerName
            : undefined
        }
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Main SceneRenderer Dispatcher                                              */
/* -------------------------------------------------------------------------- */

export interface SceneRendererProps {
  scene: StoryScene;
  seriesTitle: string;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  seriesTitle,
}) => {
  switch (scene.type) {
    case "character_talk":
      return <CharacterTalkLayout scene={scene} seriesTitle={seriesTitle} />;
    case "chat_ui":
      return <ChatUILayout scene={scene} seriesTitle={seriesTitle} />;
    case "info_card":
      return <InfoCardLayout scene={scene} seriesTitle={seriesTitle} />;
    case "dialogue":
      return <DialogueLayout scene={scene} seriesTitle={seriesTitle} />;
    default:
      return null;
  }
};
