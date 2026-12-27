/** Taş ocak, bacadan inen ip ve torba. Düz renk, bıçak kesiği kenar. */
export function TorbaCizimi({ open, turn }: { open: boolean; turn: number }) {
  return (
    <svg viewBox="0 0 320 208" aria-hidden="true" className="torba-cizim">
      <path fill="#0a141c" d="M36 14h248v186H36z" />
      {/* Bacadan düşen gece aydınlığı */}
      <path fill="#1c3a4e" d="M128 14h64l33 180H95z" />

      <g className="torba-sarkac">
        {/* Her çekişte baştan oynasın diye anahtar değişir. */}
        <g
          key={turn}
          className={turn ? "torba-cekim torba-cekildi" : "torba-cekim"}
        >
          <path fill="#c9ad7c" d="M157.500-40h5L162 72h-4.500z" />
          <path
            fill="#7a5a35"
            d="M157.500 24l5 4v3l-5-4zM157.500 38l5 4v3l-5-4zM157.500 52l5 4v3l-5-4z"
          />
          {open ? <OpenBag /> : <ClosedBag />}
        </g>
      </g>

      <Hearth />
      {open && (
        <g key={`yer-${turn}`} className="torba-dusen">
          <g transform="translate(92 187) rotate(-24)">
            <Hazelnut />
          </g>
          <g transform="translate(226 188) rotate(38)">
            <Hazelnut />
          </g>
        </g>
      )}
    </svg>
  );
}

function ClosedBag() {
  return (
    <>
      <path fill="#8c6238" d="M143 70l8 5 6-7 6 6 8-6 5 6-8 17h-17z" />
      <path
        fill="#4a2d17"
        d="M152 75l3 14h-2zM160 73l.6 16h-1.800zM169 74l-4 15h-2z"
      />
      <path
        fill="#b0854f"
        d="M150 91l20-.5 13 11 12 17 6 19-2 18-10 12-17 6-24 .5-18-6-10-13-1-18 6-18 11-17z"
      />
      <path
        fill="#7d5730"
        d="M170 90.500l13 11 12 17 6 19-2 18-10 12-17 6-14 .3 17-13 8-20-2-24z"
      />
      <Stripes d="M121 128l78-2 2.500 11-.5 9-81.500 2-.5-10z" />
      <path
        fill="#4a2d17"
        d="M150 97l-8 20 5-9zM158 98l-2 22 4-12zM139 156l3 12-6-9zM156 155l2 14-4-9z"
      />
      <path fill="#dcc594" d="M147 88l26-1 .5 6-26 1z" />
      <path fill="#7a5a35" d="M147.500 91l26-1v1.200l-26 1z" />
    </>
  );
}

function OpenBag() {
  return (
    <>
      <path fill="#c9ad7c" d="M158 69l4 0 37 41-5 2-34-38-34 38-5-2z" />
      <path fill="#2c1a0d" d="M119 110l14-7 27-2 28 2 13 7-12 10H131z" />
      <g className="torba-mal">
        <Corn />
      </g>
      <g className="torba-mal torba-mal-2">
        <Apple />
      </g>
      <g className="torba-mal torba-mal-3">
        <g transform="translate(146 104) rotate(-12)">
          <Hazelnut />
        </g>
        <g transform="translate(163 107) rotate(16)">
          <Hazelnut />
        </g>
      </g>
      <path
        fill="#b0854f"
        d="M117 109l15 5 28 2 28-2 15-5 1 24-3 22-11 13-17 6-26 .5-18-6-10-13-3-22z"
      />
      <path
        fill="#7d5730"
        d="M188 114l15-5 1 24-3 22-11 13-17 6-15 .3 18-14 9-20z"
      />
      <Stripes d="M116.500 132l87.500-1-1.500 19-84 1z" />
      <path
        fill="#dcc594"
        d="M116 107l16 6 28 2 28-2 16-6 .5 6-16 6-28 2-29-2-15.500-6z"
      />
      <path
        fill="#4a2d17"
        d="M138 156l3 12-6-9zM156 155l2 14-4-9zM133 119l2 10-4-8zM158 121l1 9-3-7z"
      />
    </>
  );
}

/** Keşan şeridi: kırmızı üstünde krem ve siyah çözgü. */
function Stripes({ d }: { d: string }) {
  return (
    <>
      <clipPath id="torba-serit">
        <path d={d} />
      </clipPath>
      <g clipPath="url(#torba-serit)">
        <path fill="#a3242b" d="M110 120h100v36H110z" />
        <path
          fill="#f5e8da"
          d="M122 120h2.500v36H122zM136 120h2v36h-2zM152 120h2.500v36H152zM166 120h2v36h-2zM182 120h2.500v36H182zM195 120h2v36h-2z"
        />
        <path
          fill="#15241f"
          d="M126 120h7v36h-7zM156 120h7v36h-7zM186 120h6v36h-6z"
        />
      </g>
    </>
  );
}

function Hazelnut() {
  return (
    <>
      <path fill="#a86f3a" d="M-8-1l3-6 6-2 6 3 2 6-3 6-6 3-6-3z" />
      <path fill="#744621" d="M3-8l4 2 2 6-3 6-6 3 4-8z" />
      <path fill="#dcc594" d="M-7 3l7 1.500L7 2.500 5 7l-5 2-5-2z" />
    </>
  );
}

function Apple() {
  return (
    <>
      <path
        fill="#a3242b"
        d="M165 92l5-8 8-1 5 2 6-2 7 3 4 8-1 10-5 9-8 4-4-1-5 1-7-4-5-9z"
      />
      <path fill="#701a20" d="M189 83l7 3 4 8-1 10-5 9-8 4 6-14z" />
      <path fill="#f5e8da" d="M170 91l3-4 2 .5-3 5-1 5z" />
      <path fill="#4a2d17" d="M181.500 86l1-10 3-1-1.500 11z" />
      <path fill="#5f7d4c" d="M185 78l6-5 8 1-5 5z" />
    </>
  );
}

function Corn() {
  return (
    <g transform="rotate(-20 142 112)">
      <path fill="#d9a441" d="M133 116l-1-28 3-14 6-9 6 9 4 14-1 28z" />
      <path
        fill="#8f6420"
        d="M136 74l1.200 40h-1.200zM141 67l.6 47h-1.200zM146.500 75l.3 39h-1.200zM132.500 84l18-.6v1.200l-18 .6zM132 92l19-.6v1.200l-19 .6zM132 100l19-.6v1.200l-19 .6zM133.500 77l15-.5v1.200l-15 .5z"
      />
      <path fill="#5f7d4c" d="M125 120l1-26 5-12 4 18 6 20z" />
      <path fill="#46613a" d="M158 120l1-24-6-13-4 18-7 19z" />
    </g>
  );
}

function Hearth() {
  return (
    <>
      <path
        fill="#2b4251"
        d="M0 22h50l-3 60 3 60-2 58H0zM320 22h-50l3 60-3 60 2 58h48z"
      />
      <path
        fill="#4b6b7d"
        d="M3 30l24-1 1 25-25 1zM31 29l16 1-2 24-13-1zM2 59l15-1v28l-15 1zM21 58l24 1 1 27-25-1zM3 91l27-1 1 25-28 1zM35 90l12 1 1 24-13-1zM2 120l17-1 1 27-18 1zM24 119l24 1-1 26-23 1zM3 151l26-1-1 26-25 1zM33 150l14 1-1 25-13 1zM317 29l-26 1-1 24 27 1zM286 30l-14 1 2 23 12-1zM318 59l-17-1 1 28 16 1zM297 58l-23 1-1 27 24-1zM317 91l-25-1-1 25 26 1zM287 91l-14 1-1 23 15-1zM318 120l-19-1 1 27 18 1zM295 119l-23 1 1 26 22 1zM317 151l-24-1 1 26 23 1zM288 150l-16 1 1 25 15 1z"
      />
      <path
        fill="#7591a0"
        d="M5 32l19-1-17 4zM23 61l19 .5-18 3zM5 93l22-1-20 4zM26 122l19 .5-18 3zM5 153l21-1-19 4zM293 32l21-1-19 4zM276 61l18-.5-16 3.500zM294 93l20-.5-18 3.500zM274 122l18-.5-16 3.500zM296 153l18-.5-16 3.500z"
      />
      <path fill="#6b4528" d="M0-2h320v25l-120 1-92-1L0 24z" />
      <path
        fill="#94673d"
        d="M4 3l102 .5L4 6zM118 4l92-.5L122 7zM224 4l92-.5L228 7z"
      />
      <path
        fill="#2c1a0d"
        d="M8 13l70 1.500L10 15zM96 15l84-1-80 2.500zM204 12l104 1.500-100 1zM0 22l108-1 92 1 120-1v3l-120 1-92-1L0 25z"
      />
      <path fill="#5b7b8c" d="M0 193l84-1 92 1 144-1v16H0z" />
      <path
        fill="#2b4251"
        d="M0 200l96 1 104-1 120 1v7H0zM104 193l2 8h-2zM214 193l-2 8h2z"
      />
    </>
  );
}
