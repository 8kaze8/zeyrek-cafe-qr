import clsx from "clsx";
import * as C from "./cizim";

/* Kalandar oyuncuları, ağaç baskı diliyle. Kaynak: karadeniz.gov.tr/torenler-8,
   Maçka 2020 ve Uzungöl 2025 fotoğrafları. Işık hep sağdan gelir, ayaklar
   y=138'e basar. Biçimleri cizim.mjs üretir. */

const INK = "#0b0908";
const FLEECE = "#2f241b";
const FLEECE_MID = "#7d6547";
const FLEECE_LIT = "#d9b27a";

/** Postun içinde ise bulanmış yüz; is lekesi düzensizdir, ten görünür. Penceredeki sürpriz de bunu kullanır. */
export function KarakonciloHead({ small }: { small?: boolean }) {
  return (
    <g>
      {!small && (
        <>
          <path fill={FLEECE} d={C.BAS.base} />
          <path fill={FLEECE_MID} d={C.BAS.mid} />
          <path fill={FLEECE_LIT} d={C.BAS.lit} />
        </>
      )}
      <path fill="#8a5a38" d={C.YUZ} />
      <path fill="#1c1310" d={C.IS} />
      {/* Elmacık kemiği, burun ve ağız: iste kalan ışık. */}
      <path
        fill="#c98f5c"
        d="M308.500 70l2.200 6.500-3 1.200 1.600-1.900zM314 74.500l2-1-1.600 5.500zM303 81.500l5.500-1 4.500.6-4.600.9z"
      />
      {!small && <path fill={FLEECE_MID} d={C.PERCEM} />}
      <path
        fill="#f6e3b8"
        d={
          small
            ? "M299 70l5-2.500 2.500 3-4 2zM309 70.500l4-3 3.500 2.500-4 2.500z"
            : "M300 70.200l3.600-1.900 2.300 2-3 1.400zM308.700 70.400l2.900-2.100 3 1.700-3 1.700z"
        }
      />
      <path
        fill={INK}
        d="M302.700 68.500l1.300.1-.3 2.600-1.100.1zM311 68.400l1.300.2-.2 2.600-1.200.1z"
      />
    </g>
  );
}

export function Karakoncilo({ small }: { small?: boolean }) {
  const post = small ? C.KUCUK : C.POST;
  return (
    <g className="karakoncilo">
      {/* Yırtık pantolon. */}
      <path
        fill="#17110d"
        d="M292 116l13 1-1 15-3-4-2 7-3-5-3 4zM309 117l13-1 1 17-3-5-3 7-3-6-3 4z"
      />
      <path
        fill={INK}
        d="M290 134l13-1 1 5.500-16 .5zM309 133.500l12-.5 5 4-1 2-16-.5z"
      />
      {/* Çivili değnek. */}
      <path fill="#5f3c23" d="M269 57l4-1.500 3 24 5 58-3.500 1-5.500-57z" />
      <path
        fill="#d9b27a"
        d="M273 58l1.500 14 1 .5L274 57zM277 92l2.500 30 .8-1z"
      />
      <path
        fill="#cfdde4"
        d="M264 61l6 .5v1.500zM265 69l6-.8v1.600zM279 64l-6 .6.2 1.500z"
      />
      {[C.KOL_SOL, C.KOL_SAG].map((arm) => (
        <g key={arm.base}>
          <path fill={FLEECE} d={arm.base} />
          <path
            fill={arm === C.KOL_SAG ? FLEECE_LIT : FLEECE_MID}
            d={arm.mid}
          />
        </g>
      ))}
      <path
        fill={INK}
        d="M341 71l3-7 3 1 3 2-1 6-5 2zM273 99l5-2 3 4-2 5-5-1z"
      />
      <path fill={FLEECE} d={post.base} />
      <path fill={FLEECE_MID} d={post.mid} />
      <path fill={FLEECE_LIT} d={post.lit} />
      <KarakonciloHead small={small} />
      <path fill={INK} d="M280 101l13 5 14 3 15-3 12-6-11 8-16 4-15-3z" />
      <g className="ziller">
        {C.CAN.map((d) => (
          <path key={d} fill="#e3a93b" stroke={INK} strokeWidth=".8" d={d} />
        ))}
      </g>
    </g>
  );
}

/** Kadın kılığındaki oyuncu: koyu örtü, bordo-siyah peştamal, bıyık. */
export function KadinKiligi() {
  return (
    <g>
      <path fill={INK} d="M358 132l10-1 1 7-13 .5zM377 131l10 1 3 6-13 .5z" />
      <path fill="#8f1f2a" d={C.ETEK} />
      <path fill={INK} d={C.SERIT} />
      <path fill="#1b1714" d={C.ORTU} />
      <path fill="#d9b27a" d={C.ORTU_KESIK} />
      <path fill="#b98658" d="M367 67l7-4 8 3 2 8-3 9-7 3-6-6z" />
      <path fill="#7a4f2f" d="M367 67l5-3-1 10 2 11-5-5z" />
      <path
        fill={INK}
        d="M370 70l4-1v2zM377 69.500l4 .5-3.500 1.500zM368 78l7-2.500 1.500 1 1.500-1 6 1.500-5 2.500-2.500-1-3 1.500zM375 71l1.500 4-2 .3z"
      />
    </g>
  );
}

/** Kategori gezintisinde bulunulan evin önünde duran Karakonçilo. */
export function KarakonciloIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="262 32 92 108" className={className} aria-hidden="true">
      <Karakoncilo small />
    </svg>
  );
}

const ROOFS = [
  "M2 13L12 7 22 1.500 31 7l11 6-9 .8-10-1.300-12 1.500z",
  "M2 13l4-5 7-5.500 18 .5 6 5 5 5-12 1-9-1.500-9 1.300z",
  "M2 13l6-6 7-4.500L29 8l13 5-10 1.200-12-1.700-8 1.500z",
];

/** Kar tutmuş küçük ev; bulunulan kategoride kepengi açılır, ışığı yanar. */
export function HouseIcon({
  variant,
  lit,
  className,
}: {
  variant: number;
  lit: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 44 30" className={className} aria-hidden="true">
      <path fill="#5a3820" d="M7 12l30-.4.4 18.400H6.600z" />
      <path
        fill="#38220f"
        d="M7 18l12-.4 18 .5-17 .6zM7 24.500l17-.3 13 .5-14 .5z"
      />
      <path fill="#cfdde4" d={ROOFS[variant % ROOFS.length]} />
      <path fill="#f2c766" d="M11 16h7v7h-7zM22 16h8v14h-8z" />
      <g className={clsx("kapak", lit && "kapak-acik")}>
        <path fill="#93663c" d="M11 16h7v7h-7zM22 16h8v14h-8z" />
        <path
          fill="#38220f"
          d="M14.200 16h.8v7h-.8zM11 17.800h7v.7h-7zM24.300 16h.6v14h-.6zM27 16h.6v14H27zM22 19h8v.8h-8zM22 26h8v.8h-8z"
        />
      </g>
    </svg>
  );
}
