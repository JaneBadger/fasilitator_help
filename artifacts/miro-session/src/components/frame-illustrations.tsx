type FrameIllustrationProps = { color?: string };

function StickyNote({ x, y, w = 36, h = 32, color, lines = 2, rotate = 0 }: { x: number; y: number; w?: number; h?: number; color: string; lines?: number; rotate?: number }) {
  return (
    <g transform={`rotate(${rotate}, ${x + w / 2}, ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={color} opacity={0.9} />
      {Array.from({ length: lines }).map((_, i) => (
        <rect key={i} x={x + 5} y={y + 8 + i * 9} width={w - 10} height={2.5} rx={1} fill="white" opacity={0.6} />
      ))}
    </g>
  );
}

function StickyLabel({ x, y, w = 54, h = 36, color, text, subtext, fontSize = 6.5, rotate = 0 }: {
  x: number; y: number; w?: number; h?: number; color: string;
  text: string; subtext?: string; fontSize?: number; rotate?: number;
}) {
  return (
    <g transform={`rotate(${rotate}, ${x + w / 2}, ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={color} opacity={0.9} />
      <text x={x + w / 2} y={y + h / 2 + (subtext ? 0 : 2.5)} textAnchor="middle" fontSize={fontSize} fill="rgba(0,0,0,0.72)" fontWeight="600">{text}</text>
      {subtext && <text x={x + w / 2} y={y + h / 2 + fontSize + 1} textAnchor="middle" fontSize={Math.max(5, fontSize - 1.5)} fill="rgba(0,0,0,0.45)">{subtext}</text>}
    </g>
  );
}

function ZoneHeader({ x, y, w, h = 16, label, color }: { x: number; y: number; w: number; h?: number; label: string; color: string }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={color} />
      <text x={x + w / 2} y={y + h / 2 + 3.5} textAnchor="middle" fontSize={7.5} fill="white" fontWeight="bold">{label}</text>
    </>
  );
}

function ColumnHeader({ x, y, w, label, color }: { x: number; y: number; w: number; label: string; color: string }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={18} rx={4} fill={color} />
      <text x={x + w / 2} y={y + 12} textAnchor="middle" fontSize={8} fill="white" fontWeight="bold">{label}</text>
    </>
  );
}

function GridLine({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ddd" strokeWidth={1} />;
}

function TableRow({ y, cols, texts }: { y: number; cols: number[]; texts: string[] }) {
  return (
    <>
      {texts.map((t, i) => (
        <text key={i} x={cols[i] + 4} y={y} fontSize={7} fill="#555">{t}</text>
      ))}
    </>
  );
}

const BG = "#f8f9fa";

export function BrainstormIllustration({ color = "#45B7D1" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect width={200} height={120} fill={BG} rx={6} />
      <ZoneHeader x={8} y={6} w={184} h={15} label="МОЗГОВОЙ ШТУРМ — по 1 идее на стикер" color={color} />
      <text x={100} y={32} textAnchor="middle" fontSize={7} fill="#777">🟡 жёлтый = идеи · 🔴 красный = проблемы · 🟢 зелёный = решения</text>
      <StickyLabel x={8}  y={38} w={44} h={30} color="#FFD93D" text="Идея А" subtext="что если..." rotate={-3} />
      <StickyLabel x={56} y={36} w={44} h={30} color="#FF6B6B" text="Боль" subtext="мешает..." rotate={2} />
      <StickyLabel x={104} y={38} w={44} h={30} color="#4ECDC4" text="Решение" subtext="попробовать..." rotate={-2} />
      <StickyLabel x={150} y={37} w={44} h={30} color="#96CEB4" text="Идея Б" subtext="можно..." rotate={3} />
      <StickyLabel x={28}  y={74} w={44} h={30} color="#A88BEB" text="Идея В" subtext="а что если..." rotate={2} />
      <StickyLabel x={80}  y={72} w={44} h={30} color="#FFD93D" text="Риск" subtext="осторожно..." rotate={-2} />
      <StickyLabel x={130} y={75} w={44} h={30} color="#FF8E53" text="Идея Г" subtext="+1" rotate={1} />
    </svg>
  );
}

export function AffinityMapIllustration({ color = "#4ECDC4" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect width={200} height={120} fill={BG} rx={6} />
      <ZoneHeader x={8} y={6} w={184} h={15} label="КАРТА СХОДСТВА — группировка идей по темам" color={color} />
      <ZoneHeader x={10} y={26} w={58} h={14} label="🔴 Процессы" color="#FF6B6B" />
      <ZoneHeader x={72} y={26} w={58} h={14} label="🔵 Коммуникация" color={color} />
      <ZoneHeader x={134} y={26} w={58} h={14} label="🟣 Культура" color="#9B59B6" />
      <StickyLabel x={12}  y={44} w={26} h={20} color="#FFADAD" text="Процесс А" fontSize={5} />
      <StickyLabel x={42}  y={44} w={26} h={20} color="#FFADAD" text="Процесс Б" fontSize={5} />
      <StickyLabel x={12}  y={68} w={26} h={20} color="#FFADAD" text="Автомат." fontSize={5} />
      <StickyLabel x={42}  y={68} w={26} h={20} color="#FFADAD" text="Ручная раб." fontSize={5} />
      <StickyLabel x={12}  y={92} w={26} h={20} color="#FFADAD" text="Дедлайны" fontSize={5} />
      <StickyLabel x={74}  y={44} w={26} h={20} color="#ADE8F4" text="Митинги" fontSize={5} />
      <StickyLabel x={104} y={44} w={26} h={20} color="#ADE8F4" text="Slack" fontSize={5} />
      <StickyLabel x={74}  y={68} w={26} h={20} color="#ADE8F4" text="Фидбэк" fontSize={5} />
      <StickyLabel x={104} y={68} w={26} h={20} color="#ADE8F4" text="1:1" fontSize={5} />
      <StickyLabel x={136} y={44} w={26} h={20} color="#E8DAEF" text="Ценности" fontSize={5} />
      <StickyLabel x={164} y={44} w={26} h={20} color="#E8DAEF" text="Доверие" fontSize={5} />
      <StickyLabel x={136} y={68} w={26} h={20} color="#E8DAEF" text="Нормы" fontSize={5} />
      <StickyLabel x={164} y={68} w={26} h={20} color="#E8DAEF" text="Ритмы" fontSize={5} />
    </svg>
  );
}

export function DotVotingIllustration({ color = "#27AE60" }: FrameIllustrationProps) {
  const items = ["Идея А", "Идея Б", "Идея В", "Идея Г", "Идея Д"];
  const dots = [[3, 2, 1], [1, 1, 0], [2, 2, 2], [0, 1, 1], [1, 0, 0]];
  const dotColors = ["#FF6B6B", "#4ECDC4", "#FFD93D"];
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <text x={100} y={14} textAnchor="middle" fontSize={9} fill="#888" fontWeight="bold">ТОЧЕЧНОЕ ГОЛОСОВАНИЕ</text>
      {items.map((item, i) => (
        <g key={i}>
          <rect x={10} y={20 + i * 17} width={95} height={14} rx={3} fill="white" stroke="#e0e0e0" strokeWidth={1} />
          <text x={16} y={30 + i * 17} fontSize={7.5} fill="#555">{item}</text>
          {dots[i].map((count, j) =>
            Array.from({ length: count }).map((_, k) => (
              <circle key={`${j}-${k}`} cx={115 + j * 25 + k * 8} cy={27 + i * 17} r={4} fill={dotColors[j]} opacity={0.85} />
            ))
          )}
        </g>
      ))}
    </svg>
  );
}

export function ImpactEffortIllustration({ color = "#27AE60" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <line x1={100} y1={10} x2={100} y2={102} stroke="#ccc" strokeWidth={1.5} />
      <line x1={12} y1={56} x2={188} y2={56} stroke="#ccc" strokeWidth={1.5} />
      <text x={56} y={20} textAnchor="middle" fontSize={7} fill="#aaa">Мало усилий</text>
      <text x={148} y={20} textAnchor="middle" fontSize={7} fill="#aaa">Много усилий</text>
      <text x={56} y={35} textAnchor="middle" fontSize={8} fill="#27AE60" fontWeight="bold">🚀 Быстрые</text>
      <text x={56} y={44} textAnchor="middle" fontSize={7} fill="#27AE60">победы</text>
      <text x={148} y={35} textAnchor="middle" fontSize={8} fill="#F39C12" fontWeight="bold">📋 Проекты</text>
      <text x={56} y={72} textAnchor="middle" fontSize={8} fill="#4ECDC4" fontWeight="bold">✨ Мелочи</text>
      <text x={148} y={72} textAnchor="middle" fontSize={8} fill="#FF6B6B" fontWeight="bold">⛔ Избегать</text>
      <text x={8} y={60} fontSize={7} fill="#888" transform="rotate(-90,8,60)" textAnchor="middle">Высокий</text>
      <circle cx={65} cy={38} r={5} fill="#27AE60" opacity={0.7} />
      <circle cx={48} cy={45} r={4} fill="#27AE60" opacity={0.7} />
      <circle cx={75} cy={30} r={3} fill="#27AE60" opacity={0.6} />
      <circle cx={145} cy={40} r={5} fill="#F39C12" opacity={0.7} />
      <circle cx={160} cy={35} r={4} fill="#F39C12" opacity={0.6} />
      <circle cx={55} cy={78} r={4} fill="#4ECDC4" opacity={0.7} />
      <circle cx={148} cy={80} r={4} fill="#FF6B6B" opacity={0.7} />
    </svg>
  );
}

export function ActionPlanIllustration({ color = "#2ECC71" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={10} y={8} width={180} height={16} rx={3} fill={color} opacity={0.85} />
      <text x={55} y={19} textAnchor="middle" fontSize={8} fill="white" fontWeight="bold">ЧТО</text>
      <text x={120} y={19} textAnchor="middle" fontSize={8} fill="white" fontWeight="bold">КТО</text>
      <text x={170} y={19} textAnchor="middle" fontSize={8} fill="white" fontWeight="bold">КОГДА</text>
      {[
        ["Провести встречу", "Аня", "15 янв"],
        ["Подготовить план", "Вася", "20 янв"],
        ["Отправить итоги", "Лена", "22 янв"],
        ["Запустить пилот", "Коля", "1 фев"],
      ].map(([what, who, when], i) => (
        <g key={i}>
          <rect x={10} y={28 + i * 19} width={180} height={17} rx={2} fill={i % 2 === 0 ? "white" : "#f0fdf4"} stroke="#e0e0e0" strokeWidth={0.5} />
          <circle cx={18} cy={37 + i * 19} r={4} fill={color} opacity={0.3} />
          <text x={28} y={40 + i * 19} fontSize={7} fill="#444">{what}</text>
          <text x={107} y={40 + i * 19} textAnchor="middle" fontSize={7} fill="#444">{who}</text>
          <text x={168} y={40 + i * 19} textAnchor="middle" fontSize={7} fill="#444">{when}</text>
        </g>
      ))}
    </svg>
  );
}

export function MadSadGladIllustration({ color = "#4ECDC4" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect width={200} height={120} fill={BG} rx={6} />
      <ZoneHeader x={8} y={6} w={56} h={15} label="😤 ЗЛИТ" color="#FF6B6B" />
      <text x={36} y={28} textAnchor="middle" fontSize={6} fill="#888">что раздражает?</text>
      <ZoneHeader x={72} y={6} w={56} h={15} label="😢 ГРУСТИТ" color="#45B7D1" />
      <text x={100} y={28} textAnchor="middle" fontSize={6} fill="#888">что огорчает?</text>
      <ZoneHeader x={136} y={6} w={56} h={15} label="😊 РАДУЕТ" color="#27AE60" />
      <text x={164} y={28} textAnchor="middle" fontSize={6} fill="#888">что нравится?</text>
      <StickyLabel x={10} y={32} w={30} h={22} color="#FFADAD" text="Долго ждём" fontSize={5.5} />
      <StickyLabel x={44} y={32} w={30} h={22} color="#FFADAD" text="Нет ресурсов" fontSize={5.5} />
      <StickyLabel x={10} y={58} w={30} h={22} color="#FFADAD" text="Не слышат" fontSize={5.5} />
      <StickyLabel x={74} y={32} w={30} h={22} color="#ADE8F4" text="Мало связи" fontSize={5.5} />
      <StickyLabel x={108} y={32} w={30} h={22} color="#ADE8F4" text="Непонятно" fontSize={5.5} />
      <StickyLabel x={74} y={58} w={30} h={22} color="#ADE8F4" text="Разрыв" fontSize={5.5} />
      <StickyLabel x={138} y={32} w={30} h={22} color="#B7E4C7" text="Команда 🔥" fontSize={5.5} />
      <StickyLabel x={170} y={32} w={22} h={22} color="#B7E4C7" text="Темп" fontSize={5.5} />
      <StickyLabel x={138} y={58} w={30} h={22} color="#B7E4C7" text="Прогресс" fontSize={5.5} />
      <StickyLabel x={138} y={84} w={30} h={22} color="#B7E4C7" text="Доверие" fontSize={5.5} />
    </svg>
  );
}

export function StartStopContinueIllustration({ color = "#9B59B6" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect width={200} height={120} fill={BG} rx={6} />
      <ZoneHeader x={8} y={6} w={56} h={15} label="▶ НАЧАТЬ" color="#27AE60" />
      <text x={36} y={28} textAnchor="middle" fontSize={5.5} fill="#888">что внедрить?</text>
      <ZoneHeader x={72} y={6} w={56} h={15} label="⏹ ПРЕКРАТИТЬ" color="#FF6B6B" />
      <text x={100} y={28} textAnchor="middle" fontSize={5.5} fill="#888">что убрать?</text>
      <ZoneHeader x={136} y={6} w={56} h={15} label="↻ ПРОДОЛЖАТЬ" color={color} />
      <text x={164} y={28} textAnchor="middle" fontSize={5.5} fill="#888">что сохранить?</text>
      <StickyLabel x={10} y={32} w={30} h={22} color="#D5F5E3" text="Стенд-апы" fontSize={5.5} />
      <StickyLabel x={44} y={32} w={30} h={22} color="#D5F5E3" text="Ретро" fontSize={5.5} />
      <StickyLabel x={10} y={58} w={30} h={22} color="#D5F5E3" text="1:1 встречи" fontSize={5.5} />
      <StickyLabel x={44} y={58} w={30} h={22} color="#D5F5E3" text="Дашборд" fontSize={5.5} />
      <StickyLabel x={74} y={32} w={30} h={22} color="#FADADD" text="Статус-письма" fontSize={5.5} />
      <StickyLabel x={108} y={32} w={30} h={22} color="#FADADD" text="Лишние митинги" fontSize={5} />
      <StickyLabel x={74} y={58} w={30} h={22} color="#FADADD" text="Ручная отчётность" fontSize={5} />
      <StickyLabel x={138} y={32} w={30} h={22} color="#E8DAEF" text="Код-ревью" fontSize={5.5} />
      <StickyLabel x={170} y={32} w={22} h={22} color="#E8DAEF" text="Канбан" fontSize={5.5} />
      <StickyLabel x={138} y={58} w={52} h={22} color="#E8DAEF" text="Планирование спринта" fontSize={5} />
    </svg>
  );
}

export function SwotIllustration({ color = "#F39C12" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={10} y={8} width={86} height={46} rx={4} fill="#D5F5E3" stroke="#27AE60" strokeWidth={1.5} />
      <rect x={104} y={8} width={86} height={46} rx={4} fill="#FADADD" stroke="#FF6B6B" strokeWidth={1.5} />
      <rect x={10} y={60} width={86} height={44} rx={4} fill="#EBF5FB" stroke="#45B7D1" strokeWidth={1.5} />
      <rect x={104} y={60} width={86} height={44} rx={4} fill="#FEF9E7" stroke={color} strokeWidth={1.5} />
      <text x={53} y={22} textAnchor="middle" fontSize={10} fill="#27AE60" fontWeight="bold">S</text>
      <text x={53} y={32} textAnchor="middle" fontSize={7.5} fill="#27AE60">Сильные стороны</text>
      <text x={147} y={22} textAnchor="middle" fontSize={10} fill="#FF6B6B" fontWeight="bold">W</text>
      <text x={147} y={32} textAnchor="middle" fontSize={7.5} fill="#FF6B6B">Слабые стороны</text>
      <text x={53} y={74} textAnchor="middle" fontSize={10} fill="#45B7D1" fontWeight="bold">O</text>
      <text x={53} y={84} textAnchor="middle" fontSize={7.5} fill="#45B7D1">Возможности</text>
      <text x={147} y={74} textAnchor="middle" fontSize={10} fill={color} fontWeight="bold">T</text>
      <text x={147} y={84} textAnchor="middle" fontSize={7.5} fill={color}>Угрозы</text>
      {[[25, 38], [50, 44], [60, 38]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={22} height={8} rx={2} fill="#27AE60" opacity={0.2} />
      ))}
      {[[118, 38], [143, 44]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={22} height={8} rx={2} fill="#FF6B6B" opacity={0.2} />
      ))}
    </svg>
  );
}

export function FishboneIllustration({ color = "#E74C3C" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <line x1={20} y1={55} x2={165} y2={55} stroke={color} strokeWidth={2.5} markerEnd="url(#arr)" />
      <rect x={165} y={44} width={28} height={22} rx={4} fill={color} />
      <text x={179} y={57} textAnchor="middle" fontSize={6.5} fill="white" fontWeight="bold">Проблема</text>
      {[
        [55, 10, 55, 55],
        [100, 10, 100, 55],
        [145, 10, 145, 55],
        [55, 100, 55, 55],
        [100, 100, 100, 55],
        [145, 100, 145, 55],
      ].map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.5} opacity={0.6} />
      ))}
      {[
        [35, 22, "Люди"],
        [80, 22, "Процесс"],
        [125, 22, "Среда"],
        [35, 90, "Метод"],
        [80, 90, "Машины"],
        [122, 90, "Материал"],
      ].map(([x, y, label], i) => (
        <text key={i} x={x as number} y={y as number} textAnchor="middle" fontSize={7} fill={color} fontWeight="bold">{label as string}</text>
      ))}
      {[
        [38, 34], [45, 26], [70, 36], [28, 40],
        [85, 34], [93, 28], [115, 36],
        [132, 34], [140, 26], [150, 40],
      ].map(([x, y], i) => (
        <line key={i} x1={x} y1={y} x2={x + 10} y2={y + 8} stroke="#bbb" strokeWidth={1} />
      ))}
    </svg>
  );
}

export function EmpathyMapIllustration({ color = "#9B59B6" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <circle cx={100} cy={55} r={14} fill={color} opacity={0.15} stroke={color} strokeWidth={1.5} />
      <text x={100} y={59} textAnchor="middle" fontSize={8} fill={color} fontWeight="bold">WHO</text>
      <line x1={100} y1={8} x2={100} y2={41} stroke="#ccc" strokeWidth={1} />
      <line x1={100} y1={69} x2={100} y2={102} stroke="#ccc" strokeWidth={1} />
      <line x1={8} y1={55} x2={86} y2={55} stroke="#ccc" strokeWidth={1} />
      <line x1={114} y1={55} x2={192} y2={55} stroke="#ccc" strokeWidth={1} />
      {[
        [100, 20, "ДУМАЕТ и ЧУВСТВУЕТ", "#FF6B6B"],
        [100, 95, "ГОВОРИТ и ДЕЛАЕТ", "#27AE60"],
        [38, 55, "ВИДИТ", "#45B7D1"],
        [160, 55, "СЛЫШИТ", "#F39C12"],
      ].map(([x, y, label, c], i) => (
        <text key={i} x={x as number} y={y as number} textAnchor="middle" fontSize={7} fill={c as string} fontWeight="bold">{label as string}</text>
      ))}
      <StickyNote x={60} y={28} w={26} h={18} color="#FADADD" lines={1} />
      <StickyNote x={112} y={28} w={26} h={18} color="#FADADD" lines={1} />
      <StickyNote x={15} y={40} w={26} h={18} color="#ADE8F4" lines={1} />
      <StickyNote x={15} y={62} w={26} h={18} color="#ADE8F4" lines={1} />
      <StickyNote x={158} y={40} w={26} h={18} color="#FEF9E7" lines={1} />
      <StickyNote x={62} y={76} w={26} h={18} color="#D5F5E3" lines={1} />
      <StickyNote x={112} y={76} w={26} h={18} color="#D5F5E3" lines={1} />
    </svg>
  );
}

export function RoundRobinIllustration({ color = "#45B7D1" }: FrameIllustrationProps) {
  const people = 6;
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <text x={100} y={14} textAnchor="middle" fontSize={9} fill="#888" fontWeight="bold">ROUND ROBIN</text>
      <circle cx={100} cy={62} r={28} fill="none" stroke="#ddd" strokeWidth={1.5} strokeDasharray="4 3" />
      {Array.from({ length: people }).map((_, i) => {
        const angle = (i / people) * Math.PI * 2 - Math.PI / 2;
        const x = 100 + 38 * Math.cos(angle);
        const y = 62 + 38 * Math.sin(angle);
        const isActive = i === 2;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={9} fill={isActive ? color : "#e0e0e0"} stroke={isActive ? color : "#ccc"} strokeWidth={isActive ? 2 : 1} />
            <text x={x} y={y + 3} textAnchor="middle" fontSize={8} fill={isActive ? "white" : "#999"}>
              {String.fromCharCode(65 + i)}
            </text>
          </g>
        );
      })}
      <path d="M 118 42 Q 130 50 122 62" fill="none" stroke={color} strokeWidth={1.5} markerEnd="url(#arr2)" />
      <text x={100} y={65} textAnchor="middle" fontSize={7} fill={color}>по очереди</text>
    </svg>
  );
}

export function MindMapIllustration({ color = "#F39C12" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <ellipse cx={100} cy={55} rx={22} ry={14} fill={color} />
      <text x={100} y={59} textAnchor="middle" fontSize={8} fill="white" fontWeight="bold">ТЕМА</text>
      {[
        [40, 22, "#FF6B6B", "Идея 1"],
        [160, 22, "#4ECDC4", "Идея 2"],
        [40, 88, "#27AE60", "Идея 3"],
        [160, 88, "#9B59B6", "Идея 4"],
        [14, 55, "#E74C3C", "Идея 5"],
        [186, 55, "#45B7D1", "Идея 6"],
      ].map(([x, y, c, label], i) => (
        <g key={i}>
          <line x1={100} y1={55} x2={x as number} y2={y as number} stroke="#ddd" strokeWidth={1.5} />
          <ellipse cx={x as number} cy={y as number} rx={18} ry={11} fill={c as string} opacity={0.8} />
          <text x={x as number} y={(y as number) + 4} textAnchor="middle" fontSize={6.5} fill="white">{label as string}</text>
        </g>
      ))}
    </svg>
  );
}

export function HowMightWeIllustration({ color = "#45B7D1" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 125" className="w-full h-full">
      <rect width={200} height={125} fill={BG} rx={6} />
      <ZoneHeader x={8} y={6} w={184} h={15} label="КАК МЫ МОГЛИ БЫ... — HMW вопросы" color={color} />
      <rect x={15} y={27} width={170} height={13} rx={3} fill={color} opacity={0.12} stroke={color} strokeWidth={1} />
      <text x={100} y={36.5} textAnchor="middle" fontSize={7} fill={color} fontWeight="600">🎯 Вопрос сессии — один на все группы</text>
      <StickyLabel x={8}  y={46} w={58} h={32} color="#FFD93D" text="Как мы могли бы..." subtext="ускорить онбординг?" />
      <StickyLabel x={72} y={46} w={58} h={32} color="#FF6B6B" text="Как мы могли бы..." subtext="снизить отток?" />
      <StickyLabel x={136} y={46} w={56} h={32} color={color} text="Как мы могли бы..." subtext="улучшить связь?" />
      <StickyLabel x={8}  y={84} w={58} h={32} color="#96CEB4" text="Как мы могли бы..." subtext="вовлечь команду?" />
      <StickyLabel x={72} y={84} w={58} h={32} color="#A88BEB" text="Как мы могли бы..." subtext="упростить процесс?" />
      <StickyLabel x={136} y={84} w={56} h={32} color="#FF8E53" text="Как мы могли бы..." subtext="масштабировать?" />
    </svg>
  );
}

export function CheckInIllustration({ color = "#FF6B6B" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect width={200} height={120} fill={BG} rx={6} />
      <ZoneHeader x={8} y={6} w={184} h={15} label="ЧЕК-ИН — каждый отвечает по кругу" color={color} />
      <rect x={15} y={27} width={170} height={14} rx={4} fill="#fff3f3" stroke={color} strokeWidth={1.2} />
      <text x={100} y={37} textAnchor="middle" fontSize={7.5} fill={color} fontWeight="600">💬 «Одно слово — как ты сейчас?»</text>
      <StickyLabel x={10}  y={48} w={42} h={28} color="#FFD93D" text="⚡ Бодр" subtext="готов к работе" fontSize={6.5} />
      <StickyLabel x={56}  y={48} w={42} h={28} color="#FF6B6B" text="😴 Устал" subtext="но включён" fontSize={6.5} />
      <StickyLabel x={102} y={48} w={42} h={28} color="#4ECDC4" text="🤩 Горю" subtext="интересно" fontSize={6.5} />
      <StickyLabel x={148} y={48} w={44} h={28} color="#96CEB4" text="🤔 Думаю" subtext="есть вопросы" fontSize={6.5} />
      <text x={100} y={92} textAnchor="middle" fontSize={6.5} fill="#aaa">Фасилитатор записывает ответы</text>
      <text x={100} y={103} textAnchor="middle" fontSize={6.5} fill="#aaa">🟡 = настроение · 1–2 мин на человека</text>
    </svg>
  );
}

export function WorldCafeIllustration({ color = "#F39C12" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <text x={100} y={14} textAnchor="middle" fontSize={9} fill="#888" fontWeight="bold">WORLD CAFÉ</text>
      {[
        [48, 42, "#FFD93D", "Стол 1"],
        [152, 42, "#4ECDC4", "Стол 2"],
        [100, 85, "#FF6B6B", "Стол 3"],
      ].map(([cx, cy, c, label], i) => (
        <g key={i}>
          <circle cx={cx as number} cy={cy as number} r={24} fill={c as string} opacity={0.25} stroke={c as string} strokeWidth={1.5} />
          <text x={cx as number} y={(cy as number) + 4} textAnchor="middle" fontSize={8} fill={c as string} fontWeight="bold">{label as string}</text>
          {Array.from({ length: 4 }).map((_, j) => {
            const a = (j / 4) * Math.PI * 2;
            return (
              <circle key={j} cx={(cx as number) + 18 * Math.cos(a)} cy={(cy as number) + 18 * Math.sin(a)} r={5} fill={c as string} opacity={0.6} />
            );
          })}
        </g>
      ))}
      <path d="M 72 42 Q 100 30 128 42" fill="none" stroke="#aaa" strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#arr3)" />
      <path d="M 62 60 Q 70 90 90 82" fill="none" stroke="#aaa" strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#arr3)" />
    </svg>
  );
}

export function RoseThrornBudIllustration({ color = "#E74C3C" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={8} y={8} width={56} height={94} rx={6} fill="#FADADD" stroke="#FF6B6B" strokeWidth={1.5} />
      <rect x={72} y={8} width={56} height={94} rx={6} fill="#FFF3CD" stroke="#F39C12" strokeWidth={1.5} />
      <rect x={136} y={8} width={56} height={94} rx={6} fill="#D5F5E3" stroke="#27AE60" strokeWidth={1.5} />
      <text x={36} y={24} textAnchor="middle" fontSize={14}>🌹</text>
      <text x={100} y={24} textAnchor="middle" fontSize={14}>🌵</text>
      <text x={164} y={24} textAnchor="middle" fontSize={14}>🌱</text>
      <text x={36} y={36} textAnchor="middle" fontSize={8} fill="#FF6B6B" fontWeight="bold">РОЗЫ</text>
      <text x={100} y={36} textAnchor="middle" fontSize={8} fill="#F39C12" fontWeight="bold">ШИПЫ</text>
      <text x={164} y={36} textAnchor="middle" fontSize={8} fill="#27AE60" fontWeight="bold">БУТОНЫ</text>
      <text x={36} y={48} textAnchor="middle" fontSize={6.5} fill="#888">Что хорошо</text>
      <text x={100} y={48} textAnchor="middle" fontSize={6.5} fill="#888">Проблемы</text>
      <text x={164} y={48} textAnchor="middle" fontSize={6.5} fill="#888">Потенциал</text>
      <StickyNote x={14} y={56} w={44} h={22} color="#FFADAD" lines={2} />
      <StickyNote x={78} y={56} w={44} h={22} color="#FFE69C" lines={2} />
      <StickyNote x={142} y={56} w={44} h={22} color="#B7E4C7" lines={2} />
      <StickyNote x={14} y={82} w={44} h={16} color="#FFADAD" lines={1} />
      <StickyNote x={78} y={82} w={44} h={16} color="#FFE69C" lines={1} />
      <StickyNote x={142} y={82} w={44} h={16} color="#B7E4C7" lines={1} />
    </svg>
  );
}

export function StakeholderMapIllustration({ color = "#9B59B6" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <circle cx={100} cy={58} r={46} fill="none" stroke="#e0e0e0" strokeWidth={1} strokeDasharray="3 2" />
      <circle cx={100} cy={58} r={30} fill="none" stroke="#ccc" strokeWidth={1} strokeDasharray="3 2" />
      <circle cx={100} cy={58} r={14} fill={color} opacity={0.2} stroke={color} strokeWidth={1.5} />
      <text x={100} y={62} textAnchor="middle" fontSize={7} fill={color} fontWeight="bold">Продукт</text>
      <text x={100} y={12} textAnchor="middle" fontSize={7.5} fill="#888" fontWeight="bold">КАРТА СТЕЙКХОЛДЕРОВ</text>
      {[
        [100, 26, "#FF6B6B", "CEO"],
        [100, 92, "#45B7D1", "Users"],
        [54, 58, "#F39C12", "Team"],
        [146, 58, "#27AE60", "PM"],
        [68, 35, "#9B59B6", "Dev"],
        [132, 35, "#E74C3C", "Design"],
        [68, 80, "#4ECDC4", "QA"],
        [132, 80, "#F39C12", "Sales"],
      ].map(([x, y, c, label], i) => (
        <g key={i}>
          <circle cx={x as number} cy={y as number} r={9} fill={c as string} opacity={0.8} />
          <text x={x as number} y={(y as number) + 3} textAnchor="middle" fontSize={5.5} fill="white" fontWeight="bold">{label as string}</text>
        </g>
      ))}
    </svg>
  );
}

export function DecisionMatrixIllustration({ color = "#27AE60" }: FrameIllustrationProps) {
  const criteria = ["Стоимость", "Скорость", "Риск", "Итог"];
  const options = ["Вар. 1", "Вар. 2", "Вар. 3"];
  const scores = [[3, 2, 1, 6], [1, 3, 2, 6], [2, 1, 3, 6]];
  const colors = ["#FFD93D", "#4ECDC4", "#FF6B6B"];
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={46} y={8} width={154} height={14} rx={3} fill={color} opacity={0.8} />
      {criteria.map((c, i) => (
        <text key={i} x={66 + i * 34} y={18} textAnchor="middle" fontSize={7} fill="white" fontWeight="bold">{c}</text>
      ))}
      {options.map((opt, i) => (
        <g key={i}>
          <rect x={8} y={28 + i * 24} width={34} height={20} rx={2} fill={colors[i]} opacity={0.25} />
          <text x={25} y={41 + i * 24} textAnchor="middle" fontSize={7} fill="#555" fontWeight="bold">{opt}</text>
          {scores[i].map((s, j) => (
            <g key={j}>
              <rect x={48} y={28 + i * 24 + j * 0} width={30} height={20} rx={2} fill={j === 3 ? colors[i] : "white"} stroke="#e0e0e0" strokeWidth={0.5}
                x2={48 + j * 34} />
              <rect x={48 + j * 34} y={28 + i * 24} width={30} height={20} rx={2}
                fill={j === 3 ? colors[i] : "white"} stroke="#e0e0e0" strokeWidth={0.5} />
              <text x={63 + j * 34} y={41 + i * 24} textAnchor="middle" fontSize={8.5}
                fill={j === 3 ? "white" : "#333"} fontWeight={j === 3 ? "bold" : "normal"}>{s}</text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function FourLsIllustration({ color = "#45B7D1" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={8} y={8} width={88} height={46} rx={5} fill="#D5F5E3" stroke="#27AE60" strokeWidth={1.5} />
      <rect x={104} y={8} width={88} height={46} rx={5} fill="#EBF5FB" stroke={color} strokeWidth={1.5} />
      <rect x={8} y={60} width={88} height={46} rx={5} fill="#FEF9E7" stroke="#F39C12" strokeWidth={1.5} />
      <rect x={104} y={60} width={88} height={46} rx={5} fill="#FADADD" stroke="#FF6B6B" strokeWidth={1.5} />
      <text x={52} y={22} textAnchor="middle" fontSize={8} fill="#27AE60" fontWeight="bold">❤️ LIKED</text>
      <text x={148} y={22} textAnchor="middle" fontSize={8} fill={color} fontWeight="bold">📚 LEARNED</text>
      <text x={52} y={74} textAnchor="middle" fontSize={8} fill="#F39C12" fontWeight="bold">⚠️ LACKED</text>
      <text x={148} y={74} textAnchor="middle" fontSize={8} fill="#FF6B6B" fontWeight="bold">💭 LONGED FOR</text>
      <StickyNote x={14} y={32} w={36} h={18} color="#B7E4C7" lines={1} />
      <StickyNote x={54} y={32} w={36} h={18} color="#B7E4C7" lines={1} />
      <StickyNote x={110} y={32} w={36} h={18} color="#ADE8F4" lines={1} />
      <StickyNote x={14} y={84} w={36} h={18} color="#FFE69C" lines={1} />
      <StickyNote x={110} y={84} w={36} h={18} color="#FFADAD" lines={1} />
      <StickyNote x={150} y={84} w={36} h={18} color="#FFADAD" lines={1} />
    </svg>
  );
}

export function JourneyMapIllustration({ color = "#F39C12" }: FrameIllustrationProps) {
  const stages = ["Осознание", "Изучение", "Решение", "Опыт", "Лояльность"];
  const emojiRow = ["😐", "🤔", "😊", "😍", "🤩"];
  const painY = [60, 75, 50, 40, 35];
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      {stages.map((s, i) => (
        <g key={i}>
          <text x={20 + i * 36} y={14} textAnchor="middle" fontSize={5.5} fill="#888" fontWeight="bold">{s}</text>
          <text x={20 + i * 36} y={28} textAnchor="middle" fontSize={10}>{emojiRow[i]}</text>
          <circle cx={20 + i * 36} cy={painY[i]} r={5} fill={color} opacity={0.8} />
          {i < stages.length - 1 && (
            <line x1={20 + i * 36 + 5} y1={painY[i]} x2={20 + (i + 1) * 36 - 5} y2={painY[i + 1]} stroke={color} strokeWidth={2} />
          )}
        </g>
      ))}
      <line x1={10} y1={38} x2={10} y2={95} stroke="#ddd" strokeWidth={1} />
      <line x1={10} y1={95} x2={190} y2={95} stroke="#ddd" strokeWidth={1} />
      {stages.map((_, i) => (
        <StickyNote key={i} x={3 + i * 36} y={80} w={32} h={12} color={color} lines={1} />
      ))}
    </svg>
  );
}

export function ParkingLotIllustration({ color = "#6C757D" }: FrameIllustrationProps) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={8} y={8} width={184} height={20} rx={4} fill={color} opacity={0.15} stroke={color} strokeWidth={1.5} />
      <text x={100} y={22} textAnchor="middle" fontSize={9} fill={color} fontWeight="bold">🅿️ ПАРКОВКА</text>
      {[
        ["Вопрос 1", "#FF6B6B"],
        ["Вопрос 2", "#F39C12"],
        ["Вопрос 3", "#45B7D1"],
        ["Вопрос 4", "#27AE60"],
      ].map(([label, c], i) => (
        <g key={i}>
          <rect x={12} y={34 + i * 17} width={168} height={14} rx={3} fill="white" stroke={c as string} strokeWidth={1} />
          <circle cx={22} cy={41 + i * 17} r={4} fill={c as string} opacity={0.7} />
          <text x={34} y={45 + i * 17} fontSize={7.5} fill="#555">{label as string}</text>
          <text x={172} y={45 + i * 17} textAnchor="middle" fontSize={7} fill="#aaa">→</text>
        </g>
      ))}
    </svg>
  );
}

export function GroundRulesIllustration({ color = "#7F8C8D" }: FrameIllustrationProps) {
  const rules = [
    "🤐 Не перебивать",
    "✋ Правило руки",
    "📵 Мобильная этика",
    "🎯 Фасилитатор рулит",
    "🤝 Все мнения равны",
  ];
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={8} y={6} width={184} height={18} rx={4} fill={color} opacity={0.8} />
      <text x={100} y={18} textAnchor="middle" fontSize={9} fill="white" fontWeight="bold">ПРАВИЛА ВСТРЕЧИ</text>
      {rules.map((rule, i) => (
        <g key={i}>
          <rect x={12} y={28 + i * 16} width={176} height={13} rx={2} fill={i % 2 === 0 ? "#f5f5f5" : "white"} />
          <text x={18} y={38 + i * 16} fontSize={7.5} fill="#444">{rule}</text>
        </g>
      ))}
    </svg>
  );
}

export function GenericIllustration({ color = "#888", title = "Фрейм" }: { color?: string; title?: string }) {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      <rect width={200} height={110} fill={BG} rx={6} />
      <rect x={10} y={10} width={180} height={90} rx={6} fill={color} opacity={0.08} stroke={color} strokeWidth={1.5} strokeDasharray="4 3" />
      <StickyNote x={20} y={25} w={44} h={32} color="#FFD93D" lines={2} />
      <StickyNote x={78} y={25} w={44} h={32} color={color} lines={2} />
      <StickyNote x={136} y={25} w={44} h={32} color="#96CEB4" lines={2} />
      <StickyNote x={48} y={68} w={44} h={28} color="#FF8E53" lines={2} />
      <StickyNote x={108} y={68} w={44} h={28} color="#A88BEB" lines={2} />
      <text x={100} y={105} textAnchor="middle" fontSize={7} fill={color} fontWeight="bold">{title}</text>
    </svg>
  );
}

function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-zа-яё0-9]/gi, " ").trim();
}

function matchesAny(name: string, keywords: string[]): boolean {
  const n = normalize(name);
  return keywords.some((k) => n.includes(k));
}

export function getFrameIllustration(frameworkName: string, color?: string): React.ReactNode {
  const n = normalize(frameworkName);
  const p = { color };

  if (matchesAny(n, ["мозговой штурм", "brainstorm", "silent", "тихий", "брейн"])) return <BrainstormIllustration {...p} />;
  if (matchesAny(n, ["affinity", "аффин", "кластер", "clustering", "группир"])) return <AffinityMapIllustration {...p} />;
  if (matchesAny(n, ["dot voting", "точечное голос", "голосование точк", "приоритизац"])) return <DotVotingIllustration {...p} />;
  if (matchesAny(n, ["impact", "effort", "усилие", "влияние", "матрица приоритет"])) return <ImpactEffortIllustration {...p} />;
  if (matchesAny(n, ["план действий", "action plan", "action item", "договорённост"])) return <ActionPlanIllustration {...p} />;
  if (matchesAny(n, ["mad", "sad", "glad"])) return <MadSadGladIllustration {...p} />;
  if (matchesAny(n, ["start", "stop", "continue", "старт стоп продолж"])) return <StartStopContinueIllustration {...p} />;
  if (matchesAny(n, ["swot"])) return <SwotIllustration {...p} />;
  if (matchesAny(n, ["fishbone", "ишикава", "рыбная кость", "причин"])) return <FishboneIllustration {...p} />;
  if (matchesAny(n, ["empathy", "эмпати", "карта эмпат"])) return <EmpathyMapIllustration {...p} />;
  if (matchesAny(n, ["round robin", "раунд", "по очереди", "передача слова"])) return <RoundRobinIllustration {...p} />;
  if (matchesAny(n, ["mind map", "майнд", "интеллект", "ментальная"])) return <MindMapIllustration {...p} />;
  if (matchesAny(n, ["how might", "как нам могло", "hmw"])) return <HowMightWeIllustration {...p} />;
  if (matchesAny(n, ["check-in", "checkin", "чекин", "открытие", "icebreaker", "энергизер", "разогрев", "лёд"])) return <CheckInIllustration {...p} />;
  if (matchesAny(n, ["world cafe", "world café", "ворлд кафе", "кафе"])) return <WorldCafeIllustration {...p} />;
  if (matchesAny(n, ["rose", "thorn", "bud", "роза", "шип", "бутон"])) return <RoseThrornBudIllustration {...p} />;
  if (matchesAny(n, ["stakeholder", "стейкхолдер", "заинтерес", "карта участн"])) return <StakeholderMapIllustration {...p} />;
  if (matchesAny(n, ["decision matrix", "матрица решен"])) return <DecisionMatrixIllustration {...p} />;
  if (matchesAny(n, ["4l", "four l", "liked", "learned", "lacked", "longed"])) return <FourLsIllustration {...p} />;
  if (matchesAny(n, ["journey", "путь", "customer", "пользоват путь"])) return <JourneyMapIllustration {...p} />;
  if (matchesAny(n, ["parking", "парковка"])) return <ParkingLotIllustration {...p} />;
  if (matchesAny(n, ["правила", "ground rule", "регламент"])) return <GroundRulesIllustration {...p} />;

  return <GenericIllustration color={color} title={frameworkName} />;
}
