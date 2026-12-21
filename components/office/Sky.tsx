import styles from "./office.module.css";

function Satellite({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <path
        fill="var(--sky-rock)"
        d="M-85 0H83V14H67V30H52V43H25V60H14V78H-9V64H-20V43H-44V34H-62V18H-85Z"
      />
      <path fill="var(--sky-clay)" d="M-85 0H2V28H-14V43H-27V33H-59V18H-85Z" />
      <path
        fill="var(--sky-forest)"
        d="M-92 -9H-70V-15H62V-9H87V6H50V10H-38V7H-92Z"
      />
      <path fill="var(--sky-grass)" d="M-87 -10H-69V-17H53V-9H76V-4H-87Z" />
      <path
        stroke="var(--sky-bark)"
        strokeWidth="5"
        d="M-36 -16V-46M-54 -15V-36"
      />
      <path
        fill="var(--sky-leaf)"
        d="M-71 -27V-44H-57V-57H-44V-67H-25V-53H-12V-36H-20V-28Z"
      />
      <path fill="var(--sky-lime)" d="M-61 -53H-49V-66H-28V-48H-61Z" />
      <path
        fill="var(--sky-sail)"
        d="M22 -14L24 -77H28L31 -14Z M25 -76L-19 -88L-10 -89L28 -82L60 -109L57 -100L31 -76L39 -36L33 -44Z"
      />
      <path fill="var(--sky-sun)" d="M22 -82H31V-73H22Z" />
      <path fill="var(--sky-water)" d="M-49 1H-38V64H-43V92H-48Z" />
      <path fill="var(--sky-mist)" d="M-65 59H-23V65H-65Z" />
    </g>
  );
}
export function Sky() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <svg viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice">
        <defs>
          <g id="solar-cloud">
            <path
              d="M0 56H25V40H58V20H93V0H145V12H174V28H207V42H248V56H285V65H0Z"
              fill="var(--sky-cloud)"
            />
            <path
              d="M0 65H108V52H155V39H201V49H239V56H270V65H303V76H0Z"
              fill="var(--sky-blush)"
            />
            <path
              d="M50 79H117V85H50ZM290 48H338V54H290Z"
              fill="var(--sky-light)"
            />
          </g>
          <g id="valley-oak">
            <path
              fill="var(--sky-bark)"
              d="M-47 0v-6h19v-7h12v-16h5v-42h-8v-12h-18v-13h-32v-9h43v10h16v6H7v-11h22v-9h46v8H49v7H31v11H19v9h-5v42h5v15h9v9h21V0Z"
            />
            <path
              fill="var(--sky-forest)"
              d="M-122-104v-14h15v-9h16v-11h19v-11h29v-14h37v-9h23v12h21v10h31v11h23v9h16v7h12v17H99v10H66v-6H28v-8H-4v5h-18v7h-26v-7h-25v7h-35v-6Z"
            />
            <path
              fill="var(--sky-leaf)"
              d="M-114-119v-9h23v-12h18v-16h31v-14h23v-10h41v9h23v11h21v12h18v10h20v9h10v10h-11v6H79v-11H45v6H11v-6h-40v11h-28v-8h-23v9h-26v-7Z"
            />
            <path
              fill="var(--sky-lime)"
              d="M-83-141v-13h19v-9h22v-11h25v-9h37v9h20v7h-46v10h-27v9h-36v7ZM35-149h27v7h21v7H50v-7H35Z"
            />
          </g>
          <g id="valley-bluff">
            <path
              fill="var(--sky-rock)"
              d="M-258 421V81h42V35h40V10h31V-3h232v13h32v14h21v25h15v64h17v60h21v32h22v29h23v45h48v40h54v102Z"
            />
            <path
              fill="var(--sky-clay)"
              d="M-60 6h151v12h33v29h19v66h17v62h16v40h-34v-29h-25v-41h-9V74H93v38H82v29H62v-29H46V65H26v30H13V38h-28v104h-9v63h-17V88h-19Z"
            />
            <path
              fill="var(--sky-grass)"
              d="M-168 0v-11h45v-10h32v8h45v-7h59v9h44v-4h34v15h18v11h-41v9H32V10h-91v10h-64V6Z"
            />
            <use
              href="#valley-oak"
              transform="translate(-15 -12) scale(1.26)"
            />
            <use href="#valley-oak" transform="translate(88 -4) scale(.25)" />
            <use href="#valley-oak" transform="translate(166 179) scale(.48)" />
          </g>
        </defs>
        <g className={styles.stars}>
          {Array.from({ length: 135 }, (_, i) => (
            <path
              key={i}
              opacity={0.4 + (i % 5) * 0.145}
              transform={`translate(${(i * 127 + i * i * 11) % 1600} ${(i * 77 + i * i * 39) % 655})`}
              d={
                i % 7 === 0
                  ? "M-1 -5h2v4h4v2h-4v4h-2v-4h-4v-2h4z"
                  : "M0 0h2v2h-2z"
              }
            />
          ))}
        </g>
        <g opacity=".68">
          <use href="#solar-cloud" transform="translate(-99 156) scale(1.11)" />
          <use href="#solar-cloud" transform="translate(375 129) scale(.55)" />
          <use href="#solar-cloud" transform="translate(1045 112) scale(.62)" />
          <use href="#solar-cloud" transform="translate(1375 140) scale(1.1)" />
          <use href="#solar-cloud" transform="translate(105 423) scale(.73)" />
          <use href="#solar-cloud" transform="translate(1194 385) scale(.75)" />
        </g>
        <g opacity=".19">
          <use href="#valley-bluff" transform="translate(283 518) scale(.81)" />
          <use
            href="#valley-bluff"
            transform="translate(1300 522) scale(-.85 .85)"
          />
        </g>
        <g opacity=".37">
          <use href="#valley-bluff" transform="translate(48 433) scale(.93)" />
          <use
            href="#valley-bluff"
            transform="translate(1550 492) scale(-.86 .86)"
          />
        </g>
        <g opacity=".63">
          <Satellite x={320} y={182} scale={0.44} />
          <Satellite x={1430} y={258} scale={0.54} />
        </g>
        <g opacity=".55">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <use
              key={i}
              href="#solar-cloud"
              transform={`translate(${i * 285 - 235} ${605 + 60 * Math.sin(i * 5)}) scale(${1.95 - (i % 3) * 0.37})`}
            />
          ))}
        </g>
        <g opacity=".42">
          <use href="#solar-cloud" transform="translate(-155 664) scale(3.8)" />
          <use href="#solar-cloud" transform="translate(795 715) scale(3.4)" />
        </g>
      </svg>
    </div>
  );
}
