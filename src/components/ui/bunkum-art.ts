export const svgUri = (svg: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(svg.trim()).replace(/[()']/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())

/** Six illustrated carton faces sized to the box's exact face aspect ratios (front/back 1:1.86, sides 0.62:1.86, top/bottom 1:0.62). */
export const CARTON_ART = [
  // 0: Front — Chetan Portfolio Edition
  svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 558">
    <rect width="300" height="558" fill="#ffe98a"/>
    <rect x="14" y="14" width="272" height="530" rx="18" fill="none" stroke="#0c0c10" stroke-width="5"/>
    <rect x="14" y="14" width="272" height="72" rx="18" fill="#2731e8"/>
    <rect x="14" y="54" width="272" height="32" fill="#2731e8"/>
    <text x="150" y="60" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#ffe98a" letter-spacing="2">CHETAN © 26</text>
    <circle cx="150" cy="216" r="80" fill="#ff4a2e" stroke="#0c0c10" stroke-width="5"/>
    <path d="M106 200c0-26 19-46 44-46s44 20 44 46" fill="none" stroke="#ffe98a" stroke-width="10" stroke-linecap="round"/>
    <circle cx="128" cy="214" r="10" fill="#0c0c10"/><circle cx="172" cy="214" r="10" fill="#0c0c10"/>
    <path d="M122 244c12 16 44 16 56 0" fill="none" stroke="#0c0c10" stroke-width="7" stroke-linecap="round"/>
    <rect x="34" y="328" width="232" height="46" rx="23" fill="#0c0c10"/>
    <text x="150" y="358" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="17" fill="#ffe98a">CS · AI · WEB · IOT</text>
    <rect x="34" y="396" width="110" height="58" rx="12" fill="#b9e27c" stroke="#0c0c10" stroke-width="4"/>
    <text x="89" y="432" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="#0c0c10">JAVA</text>
    <rect x="156" y="396" width="110" height="58" rx="12" fill="#2731e8" stroke="#0c0c10" stroke-width="4"/>
    <text x="211" y="432" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="#ffe98a">REACT</text>
    <text x="150" y="506" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="15" fill="#0c0c10" letter-spacing="1">BENGALURU · INDIA</text>
  </svg>`),
  // 1: Back — Ship Log
  svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 558">
    <rect width="300" height="558" fill="#f6f1e3"/>
    <rect x="16" y="16" width="268" height="526" rx="14" fill="none" stroke="#0c0c10" stroke-width="5"/>
    <rect x="32" y="36" width="236" height="44" fill="#0c0c10"/>
    <text x="150" y="64" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="17" fill="#f6f1e3">SHIP LOG // 2026</text>
    <g font-family="system-ui,sans-serif" font-weight="800" font-size="21" fill="#0c0c10">
      <rect x="32" y="102" width="236" height="72" rx="12" fill="#b9e27c" stroke="#0c0c10" stroke-width="4"/>
      <text x="50" y="136">01 CLASSMARK</text>
      <text x="50" y="160" font-size="12" font-family="ui-monospace,monospace">PWA · ANDROID · FIREBASE</text>
      <rect x="32" y="188" width="236" height="72" rx="12" fill="#ffe98a" stroke="#0c0c10" stroke-width="4"/>
      <text x="50" y="222">02 PACEFUEL</text>
      <text x="50" y="246" font-size="12" font-family="ui-monospace,monospace">REACT · GEMINI AI</text>
      <rect x="32" y="274" width="236" height="72" rx="12" fill="#ff4a2e" stroke="#0c0c10" stroke-width="4"/>
      <text x="50" y="308" fill="#ffe98a">03 CLASSVITALS</text>
      <text x="50" y="332" font-size="12" font-family="ui-monospace,monospace" fill="#ffe98a">ARDUINO · RFID · IOT</text>
      <rect x="32" y="360" width="236" height="72" rx="12" fill="#2731e8" stroke="#0c0c10" stroke-width="4"/>
      <text x="50" y="394" fill="#ffe98a">04 RAILBOOK</text>
      <text x="50" y="418" font-size="12" font-family="ui-monospace,monospace" fill="#ffe98a">JAVA · SWING OOP</text>
    </g>
    <rect x="32" y="454" width="236" height="64" rx="10" fill="none" stroke="#0c0c10" stroke-width="4" stroke-dasharray="10 6"/>
    <text x="150" y="492" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="#0c0c10">CMR UNIVERSITY · B.TECH</text>
  </svg>`),
  // 2: Right side — Clean vertical label with strict spacing between top badge & bottom pill
  svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 186 558">
    <rect width="186" height="558" fill="#ff4a2e"/>
    <rect x="12" y="12" width="162" height="534" rx="14" fill="none" stroke="#0c0c10" stroke-width="5"/>
    <circle cx="93" cy="78" r="38" fill="#ffe98a" stroke="#0c0c10" stroke-width="4"/>
    <path d="M93 48v60M63 78h60M72 57l42 42M114 57l-42 42" stroke="#0c0c10" stroke-width="4.5" stroke-linecap="round"/>
    <text x="93" y="294" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif" font-weight="800" font-size="25" fill="#ffe98a" transform="rotate(-90 93 294)" letter-spacing="2">BUILD · LEARN · SHIP</text>
    <rect x="34" y="472" width="118" height="44" rx="22" fill="#0c0c10"/>
    <text x="93" y="499" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="16" fill="#ffe98a">V.2026</text>
  </svg>`),
  // 3: Left side — Code & hardware motif
  svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 186 558">
    <rect width="186" height="558" fill="#b9e27c"/>
    <rect x="12" y="12" width="162" height="534" rx="14" fill="none" stroke="#0c0c10" stroke-width="5"/>
    <g stroke="#0c0c10" stroke-width="4" fill="#2731e8">
      <rect x="34" y="42" width="118" height="84" rx="12"/>
      <text x="93" y="96" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="34" fill="#ffe98a" stroke="none">{ }</text>
    </g>
    <g stroke="#0c0c10" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M46 168h94M46 202h64M46 236h94M46 270h78M46 304h94"/>
      <circle cx="136" cy="202" r="8" fill="#ff4a2e"/>
      <circle cx="136" cy="270" r="8" fill="#ffe98a"/>
    </g>
    <rect x="34" y="352" width="118" height="154" rx="14" fill="#0c0c10"/>
    <text x="93" y="416" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#b9e27c">DSA</text>
    <text x="93" y="448" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#ffe98a">AI / ML</text>
    <text x="93" y="480" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#ff4a2e">IOT</text>
  </svg>`),
  // 4: Top — Stamp
  svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 186">
    <rect width="300" height="186" fill="#2731e8"/>
    <rect x="12" y="12" width="276" height="162" rx="14" fill="none" stroke="#ffe98a" stroke-width="5"/>
    <rect x="32" y="38" width="236" height="110" rx="55" fill="#ffe98a"/>
    <text x="150" y="88" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="25" fill="#0c0c10">OPEN TO BUILD</text>
    <text x="150" y="118" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#2731e8">SOFTWARE · AI · HARDWARE</text>
  </svg>`),
  // 5: Bottom — Barcode seal
  svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 186">
    <rect width="300" height="186" fill="#0c0c10"/>
    <rect x="12" y="12" width="276" height="162" rx="14" fill="none" stroke="#f6f1e3" stroke-width="4"/>
    <g fill="#f6f1e3">
      <rect x="38" y="38" width="8" height="68"/><rect x="52" y="38" width="16" height="68"/>
      <rect x="76" y="38" width="6" height="68"/><rect x="90" y="38" width="12" height="68"/>
      <rect x="110" y="38" width="18" height="68"/><rect x="136" y="38" width="6" height="68"/>
      <rect x="150" y="38" width="14" height="68"/><rect x="172" y="38" width="8" height="68"/>
      <rect x="188" y="38" width="16" height="68"/><rect x="212" y="38" width="6" height="68"/>
      <rect x="226" y="38" width="12" height="68"/><rect x="246" y="38" width="16" height="68"/>
    </g>
    <text x="150" y="142" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="#ffe98a">CHETAN VENUGOPALA · BLR</text>
  </svg>`),
]

/**
 * 12 bespoke, safe-padded 360×360 SVG project illustrations (3 per project).
 * Key visuals sit inside the inner 230×230 circle so 1:1, 3:4, 4:3 and circular crops never clip content.
 */
export const PROJECT_ART: Record<string, string[]> = {
  classmark: [
    // 0: Cover — Classmark Attendance App
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#2a6b62"/>
      <rect x="86" y="54" width="188" height="252" rx="24" fill="#f6f1e3" stroke="#0c0c10" stroke-width="6"/>
      <rect x="104" y="76" width="152" height="36" rx="10" fill="#0c0c10"/>
      <text x="180" y="99" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="16" fill="#ffe98a">CLASSMARK</text>
      <circle cx="180" cy="176" r="46" fill="none" stroke="#d5d1c6" stroke-width="14"/>
      <circle cx="180" cy="176" r="46" fill="none" stroke="#2a6b62" stroke-width="14" stroke-dasharray="235 60" stroke-linecap="round" transform="rotate(-90 180 176)"/>
      <text x="180" y="182" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="22" fill="#0c0c10">84%</text>
      <rect x="108" y="242" width="144" height="22" rx="11" fill="#b9e27c" stroke="#0c0c10" stroke-width="3"/>
      <text x="180" y="257" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="11" fill="#0c0c10">SAFE TO MISS: 3</text>
      <text x="180" y="286" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="10" fill="#2a6b62">PWA · ANDROID</text>
    </svg>`),
    // 1: Interface — Subject rows
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#ffe98a"/>
      <rect x="70" y="70" width="220" height="220" rx="22" fill="#0c0c10"/>
      <text x="180" y="106" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#ffe98a">TERM SCHEDULE</text>
      <rect x="90" y="122" width="180" height="38" rx="10" fill="#b9e27c"/>
      <text x="106" y="146" font-family="system-ui,sans-serif" font-weight="800" font-size="14" fill="#0c0c10">DSA LAB</text>
      <text x="254" y="146" text-anchor="end" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#0c0c10">91%</text>
      <rect x="90" y="170" width="180" height="38" rx="10" fill="#f6f1e3"/>
      <text x="106" y="194" font-family="system-ui,sans-serif" font-weight="800" font-size="14" fill="#0c0c10">COMP ARCH</text>
      <text x="254" y="194" text-anchor="end" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#0c0c10">78%</text>
      <rect x="90" y="218" width="180" height="38" rx="10" fill="#ff4a2e"/>
      <text x="106" y="242" font-family="system-ui,sans-serif" font-weight="800" font-size="14" fill="#ffe98a">OS THEORY</text>
      <text x="254" y="242" text-anchor="end" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#ffe98a">72%</text>
    </svg>`),
    // 2: Details — Cloud Sync + Gemini Parse
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#2731e8"/>
      <rect x="74" y="74" width="212" height="212" rx="28" fill="#f6f1e3" stroke="#0c0c10" stroke-width="6"/>
      <path d="M126 178c-14 0-24-10-24-23 0-12 9-22 21-23 5-18 22-30 41-30 22 0 40 16 42 37 12 2 21 12 21 25 0 14-11 24-25 24z" fill="#2731e8" stroke="#0c0c10" stroke-width="5"/>
      <path d="M168 156l12 12 22-24" fill="none" stroke="#ffe98a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="102" y="206" width="156" height="32" rx="16" fill="#0c0c10"/>
      <text x="180" y="227" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="12" fill="#ffe98a">FIREBASE SYNC</text>
      <text x="180" y="262" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="15" fill="#0c0c10">GEMINI TIMETABLE</text>
    </svg>`),
  ],
  pacefuel: [
    // 0: Cover — PaceFuel Wellness Rings
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#77bb8a"/>
      <rect x="74" y="74" width="212" height="212" rx="28" fill="#0c0c10"/>
      <circle cx="180" cy="166" r="56" fill="none" stroke="#223027" stroke-width="14"/>
      <circle cx="180" cy="166" r="56" fill="none" stroke="#b9e27c" stroke-width="14" stroke-dasharray="280 90" stroke-linecap="round" transform="rotate(-90 180 166)"/>
      <circle cx="180" cy="166" r="36" fill="none" stroke="#2b2121" stroke-width="12"/>
      <circle cx="180" cy="166" r="36" fill="none" stroke="#ff4a2e" stroke-width="12" stroke-dasharray="170 70" stroke-linecap="round" transform="rotate(-90 180 166)"/>
      <text x="180" y="256" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="22" fill="#f6f1e3">PACEFUEL</text>
    </svg>`),
    // 1: Interface — Gemini Meal + Coach
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#f6f1e3"/>
      <rect x="72" y="72" width="216" height="216" rx="24" fill="#1d3a12" stroke="#0c0c10" stroke-width="5"/>
      <rect x="94" y="96" width="172" height="44" rx="12" fill="#b9e27c"/>
      <text x="180" y="123" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="16" fill="#0c0c10">GEMINI AI COACH</text>
      <rect x="94" y="156" width="80" height="58" rx="12" fill="#ffe98a"/>
      <text x="134" y="182" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="18" fill="#0c0c10">92g</text>
      <text x="134" y="201" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="10" fill="#0c0c10">PROTEIN</text>
      <rect x="186" y="156" width="80" height="58" rx="12" fill="#ff4a2e"/>
      <text x="226" y="182" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="18" fill="#ffe98a">7.8h</text>
      <text x="226" y="201" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="10" fill="#ffe98a">RECOVERY</text>
      <rect x="94" y="228" width="172" height="34" rx="17" fill="#f6f1e3"/>
      <text x="180" y="249" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="11" fill="#0c0c10">MEAL + WORKOUT PLAN</text>
    </svg>`),
    // 2: Details — Backend + Team Architecture
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#0c0c10"/>
      <circle cx="180" cy="158" r="76" fill="#77bb8a" stroke="#f6f1e3" stroke-width="5"/>
      <path d="M142 158h76M180 120v76" stroke="#0c0c10" stroke-width="8" stroke-linecap="round"/>
      <circle cx="180" cy="158" r="18" fill="#ffe98a" stroke="#0c0c10" stroke-width="5"/>
      <rect x="86" y="246" width="188" height="36" rx="18" fill="#ffe98a"/>
      <text x="180" y="269" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="12" fill="#0c0c10">BACKEND · GEMINI API</text>
    </svg>`),
  ],
  classvitals: [
    // 0: Cover — ClassVitals LCD & RFID
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#277a89"/>
      <rect x="72" y="78" width="216" height="204" rx="22" fill="#0c0c10" stroke="#f6f1e3" stroke-width="5"/>
      <rect x="96" y="100" width="168" height="82" rx="10" fill="#b9e27c"/>
      <text x="180" y="132" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="16" fill="#0c0c10">ROOM: ACTIVE</text>
      <text x="180" y="162" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="#1d3a12">24.5°C · 420 LUX</text>
      <rect x="96" y="200" width="76" height="52" rx="10" fill="#2731e8"/>
      <text x="134" y="232" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="15" fill="#ffe98a">RFID</text>
      <rect x="188" y="200" width="76" height="52" rx="10" fill="#ff4a2e"/>
      <text x="226" y="232" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="15" fill="#ffe98a">IOT</text>
    </svg>`),
    // 1: Interface — Sensor Array
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#b9e27c"/>
      <rect x="76" y="76" width="208" height="208" rx="26" fill="#0c0c10"/>
      <g stroke="#b9e27c" stroke-width="5" fill="none" stroke-linecap="round">
        <path d="M120 120h120M120 180h120M120 240h120"/>
      </g>
      <circle cx="146" cy="120" r="14" fill="#ffe98a"/>
      <circle cx="206" cy="180" r="14" fill="#ff4a2e"/>
      <circle cx="164" cy="240" r="14" fill="#2731e8"/>
      <text x="180" y="156" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#f6f1e3">TEMP · SOUND · LIGHT</text>
      <text x="180" y="216" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="18" fill="#ffe98a">CLASSVITALS</text>
    </svg>`),
    // 2: Details — Hardware Prototype Board
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#0c0c10"/>
      <rect x="78" y="78" width="204" height="204" rx="24" fill="#00979d" stroke="#f6f1e3" stroke-width="5"/>
      <rect x="128" y="128" width="104" height="104" rx="12" fill="#0c0c10"/>
      <text x="180" y="186" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="22" fill="#ffe98a">MCU</text>
      <g fill="#ffe98a">
        <rect x="104" y="144" width="18" height="10" rx="2"/><rect x="104" y="175" width="18" height="10" rx="2"/><rect x="104" y="206" width="18" height="10" rx="2"/>
        <rect x="238" y="144" width="18" height="10" rx="2"/><rect x="238" y="175" width="18" height="10" rx="2"/><rect x="238" y="206" width="18" height="10" rx="2"/>
      </g>
    </svg>`),
  ],
  railbook: [
    // 0: Cover — RailBook Seat Map
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#5c7791"/>
      <rect x="74" y="68" width="212" height="224" rx="22" fill="#f6f1e3" stroke="#0c0c10" stroke-width="6"/>
      <rect x="96" y="88" width="168" height="34" rx="10" fill="#0c0c10"/>
      <text x="180" y="110" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="16" fill="#ffe98a">RAILBOOK</text>
      <g stroke="#0c0c10" stroke-width="3">
        <rect x="104" y="138" width="32" height="32" rx="6" fill="#b9e27c"/>
        <rect x="144" y="138" width="32" height="32" rx="6" fill="#ff4a2e"/>
        <rect x="184" y="138" width="32" height="32" rx="6" fill="#b9e27c"/>
        <rect x="224" y="138" width="32" height="32" rx="6" fill="#d5d1c6"/>
        <rect x="104" y="178" width="32" height="32" rx="6" fill="#d5d1c6"/>
        <rect x="144" y="178" width="32" height="32" rx="6" fill="#b9e27c"/>
        <rect x="184" y="178" width="32" height="32" rx="6" fill="#2731e8"/>
        <rect x="224" y="178" width="32" height="32" rx="6" fill="#b9e27c"/>
      </g>
      <text x="180" y="256" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="12" fill="#0c0c10">SEAT MAP · JAVA SWING</text>
    </svg>`),
    // 1: Interface — Fare Calculator
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#ffe98a"/>
      <rect x="74" y="74" width="212" height="212" rx="24" fill="#0c0c10"/>
      <text x="180" y="116" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="#ffe98a">BLR → MYS</text>
      <rect x="98" y="136" width="164" height="58" rx="12" fill="#2731e8"/>
      <text x="180" y="174" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="28" fill="#ffe98a">₹ 485</text>
      <rect x="98" y="210" width="164" height="44" rx="22" fill="#b9e27c"/>
      <text x="180" y="237" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#0c0c10">CONFIRM TICKET</text>
    </svg>`),
    // 2: Details — E-Ticket Stub
    svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#ff4a2e"/>
      <rect x="76" y="76" width="208" height="208" rx="22" fill="#f6f1e3" stroke="#0c0c10" stroke-width="6"/>
      <line x1="90" y1="184" x2="270" y2="184" stroke="#0c0c10" stroke-width="4" stroke-dasharray="8 8"/>
      <text x="180" y="128" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#0c0c10">E-TICKET</text>
      <text x="180" y="158" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="#5c7791">COACH B2 · SEAT 14</text>
      <text x="180" y="226" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="#0c0c10">OOP · EVENT-DRIVEN</text>
      <text x="180" y="252" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="12" fill="#ff4a2e">CONFIRMED</text>
    </svg>`),
  ],
}

/** Six safe-padded square risograph cards for stack & credentials (no edge text clipping in any crop). */
export const CARD_ART: Record<string, string> = {
  java: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="#ffe98a"/>
    <circle cx="180" cy="180" r="118" fill="none" stroke="#0c0c10" stroke-width="6"/>
    <circle cx="180" cy="158" r="56" fill="#2731e8" stroke="#0c0c10" stroke-width="5"/>
    <text x="180" y="172" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="36" fill="#ffe98a">DSA</text>
    <text x="180" y="246" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="#0c0c10">JAVA + OOP</text>
  </svg>`),
  firebase: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="#ff4a2e"/>
    <circle cx="180" cy="180" r="118" fill="none" stroke="#0c0c10" stroke-width="6"/>
    <polygon points="180,96 238,204 122,204" fill="#ffe98a" stroke="#0c0c10" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="180" cy="168" r="18" fill="#0c0c10"/>
    <text x="180" y="246" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="19" fill="#ffe98a">FIREBASE SYNC</text>
  </svg>`),
  gemini: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="#2731e8"/>
    <circle cx="180" cy="180" r="118" fill="none" stroke="#ffe98a" stroke-width="6"/>
    <path d="M180 96c5 38 26 59 64 64-38 5-59 26-64 64-5-38-26-59-64-64 38-5 59-26 64-64z" fill="#ffe98a"/>
    <text x="180" y="252" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="#ffe98a">GEMINI AI</text>
  </svg>`),
  arduino: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="#b9e27c"/>
    <circle cx="180" cy="180" r="118" fill="none" stroke="#0c0c10" stroke-width="6"/>
    <circle cx="144" cy="162" r="36" fill="none" stroke="#0c0c10" stroke-width="12"/>
    <circle cx="216" cy="162" r="36" fill="none" stroke="#0c0c10" stroke-width="12"/>
    <path d="M130 162h28M202 162h28M216 148v28" stroke="#0c0c10" stroke-width="7" stroke-linecap="round"/>
    <text x="180" y="246" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="#0c0c10">ARDUINO + IOT</text>
  </svg>`),
  claude: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="#f6f1e3"/>
    <circle cx="180" cy="180" r="118" fill="none" stroke="#0c0c10" stroke-width="6"/>
    <rect x="98" y="108" width="164" height="34" rx="17" fill="#0c0c10"/>
    <text x="180" y="130" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="12" fill="#ffe98a">ANTHROPIC · 2026</text>
    <text x="180" y="182" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="28" fill="#0c0c10">CLAUDE</text>
    <text x="180" y="216" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#2731e8">ACADEMY</text>
  </svg>`),
  saylor: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="#0c0c10"/>
    <circle cx="180" cy="180" r="118" fill="none" stroke="#ffe98a" stroke-width="6"/>
    <rect x="98" y="106" width="164" height="34" rx="17" fill="#b9e27c"/>
    <text x="180" y="128" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="12" fill="#0c0c10">SAYLOR UNIV</text>
    <text x="180" y="182" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#f6f1e3">COMPUTER</text>
    <text x="180" y="214" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="22" fill="#ffe98a">ARCH &amp; SWE</text>
  </svg>`),
}

export const certCardUri = (cert: { title: string; issuer?: string; issued?: string; expires?: string }, idx: number) => {
  const palettes = [
    ["#ffe98a", "#0c0c10", "#2731e8"],
    ["#b9e27c", "#0c0c10", "#1d3a12"],
    ["#ff4a2e", "#ffe98a", "#0c0c10"],
    ["#2731e8", "#ffe98a", "#0d137a"],
    ["#f6f1e3", "#0c0c10", "#ff4a2e"],
    ["#0c0c10", "#f6f1e3", "#b9e27c"],
  ]
  const [bg, fg, accent] = palettes[idx % palettes.length]
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const words = cert.title.split(/\s+/)
  const lines: string[] = []
  let cur = ""
  for (const w of words) {
    if ((cur + " " + w).trim().length > 17 && cur) {
      lines.push(cur)
      cur = w
    } else {
      cur = (cur + " " + w).trim()
    }
  }
  if (cur) lines.push(cur)
  const shown = lines.slice(0, 3)
  const issuer = esc((cert.issuer || "Certification").toUpperCase())
  const dateLine = esc([cert.issued ? "ISSUED " + cert.issued : "", cert.expires ? "EXP " + cert.expires : ""].filter(Boolean).join(" · ") || "COURSEWORK")
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="${bg}"/>
    <rect x="28" y="28" width="304" height="304" rx="22" fill="none" stroke="${fg}" stroke-width="5"/>
    <rect x="56" y="54" width="248" height="36" rx="18" fill="${fg}"/>
    <text x="180" y="77" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="${bg}">${issuer}</text>
    ${shown
      .map(
        (ln, i) =>
          `<text x="180" y="${164 + i * 34 - (shown.length - 1) * 14}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="25" fill="${fg}">${esc(ln)}</text>`,
      )
      .join("")}
    <circle cx="180" cy="248" r="12" fill="${accent}" stroke="${fg}" stroke-width="4"/>
    <text x="180" y="294" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="13" fill="${fg}">${dateLine}</text>
  </svg>`)
}
