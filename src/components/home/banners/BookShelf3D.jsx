import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { Gift } from "lucide-react";

// Shelf of 3D books: every book shows its spine, and one book at a time
// swings open to show its cover (auto-cycles; hover/tap picks a book).
// Pure CSS 3D transforms driven by framer-motion — no extra assets.

const MAX_BOOKS = 8;
const CYCLE_MS = 2800;
// After a book is picked by hand, keep it open this long before cycling again
const MANUAL_HOLD_MS = 8000;
// Show the shelf once every cover is ready (no empty books), but never wait longer than this.
const REVEAL_TIMEOUT_MS = 3000;
const CLOSED_ANGLE = 90; // spine facing the viewer
const OPEN_ANGLE = 22; // cover facing the viewer, a little spine still visible
const SPRING = { type: "spring", stiffness: 140, damping: 20, mass: 0.9 };

// Book proportions, relative to its height
const RATIO_WIDTH = 0.66;
const RATIO_DEPTH = 0.15;
const RATIO_GAP = 0.025;

const toRad = (deg) => (deg * Math.PI) / 180;
// Titles may carry markdown bold (**…**): show plain text on the spine
const plainTitle = (title = "") => title.replace(/\*+/g, "").trim();

const useBoxSize = (ref) => {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () =>
      setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
};

const Book = ({
  book,
  index,
  isOpen,
  dims,
  onSelect,
  reduced,
  entered,
  showBadge,
}) => {
  const { W, H, D } = dims;
  const angle = useMotionValue(isOpen ? OPEN_ANGLE : CLOSED_ANGLE);
  // Whether the book was already open when the finger/mouse pressed it (phones also fire
  // hover and focus between the press and the click, which would open it too early)
  const openAtPress = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const target = isOpen ? OPEN_ANGLE : CLOSED_ANGLE;
    if (reduced) {
      angle.set(target);
      return undefined;
    }
    const controls = animate(angle, target, SPRING);
    return () => controls.stop();
  }, [isOpen, reduced, angle]);

  // Exact on-screen footprint of the rotated box, so neighbours make room.
  const slotWidth = useTransform(
    angle,
    (a) => W * Math.cos(toRad(a)) + D * Math.sin(toRad(a)),
  );
  const offsetX = useTransform(angle, (a) => D * Math.sin(toRad(a)));
  const rotateY = useTransform(angle, (a) => a);
  const lift = useTransform(
    angle,
    [OPEN_ANGLE, CLOSED_ANGLE],
    [-Math.round(H * 0.025), 0],
  );

  return (
    <motion.button
      type="button"
      // Hover only for a real mouse: on phones a tap also fakes a hover, which would open the
      // book just before the click and let that click open the pack's content straight away
      onPointerEnter={(e) => e.pointerType === "mouse" && onSelect(index)}
      onFocus={() => onSelect(index)}
      onPointerDown={() => {
        openAtPress.current = isOpen;
      }}
      onClick={(e) => {
        // First tap on a closed book only turns it open; a tap on the open book goes
        // through to the parent (e.g. shows the pack's content).
        const wasOpen = openAtPress.current ?? isOpen;
        openAtPress.current = null;
        if (!wasOpen) e.stopPropagation();
        onSelect(index);
      }}
      aria-label={plainTitle(book?.title)}
      aria-pressed={isOpen}
      className="relative shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a84b] rounded-[2px]"
      style={{ width: slotWidth, height: H, y: lift }}
      initial={reduced ? false : { opacity: 0 }}
      animate={entered ? { opacity: 1 } : { opacity: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              delay: 0.15 + index * 0.07,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }
      }
    >
      <motion.div
        className="absolute top-0 left-0"
        style={{
          width: W,
          height: H,
          x: offsetX,
          rotateY,
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Cover (front face) */}
        <div
          className="absolute inset-0 overflow-hidden rounded-r-[3px]"
          style={{
            background: "linear-gradient(135deg, #efe4c8 0%, #e3d3ad 100%)",
            boxShadow:
              "0 18px 34px -14px rgba(0,20,60,0.5), 0 6px 12px -6px rgba(0,0,0,0.25)",
          }}
        >
          <img
            src={book?.coverImage}
            alt=""
            draggable={false}
            loading="eager"
            onLoad={() => setLoaded(true)}
            className="w-full h-full object-cover transition-opacity duration-500"
            style={{ opacity: loaded ? 1 : 0 }}
          />
          {/* Hinge shading + light sheen */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.05) 6%, rgba(255,255,255,0) 12%, rgba(255,255,255,0.12) 55%, rgba(255,255,255,0) 70%)",
            }}
          />
        </div>

        {/* Spine (left face) */}
        <div
          className="absolute top-0 left-0 overflow-hidden"
          style={{
            width: D,
            height: H,
            transformOrigin: "left center",
            transform: "rotateY(90deg)",
            backgroundColor: "#00417a",
          }}
        >
          {/* Mirrored back so the spine reads correctly from the front */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ transform: "scaleX(-1)" }}
          >
            {/* Spine colour taken from the cover itself, blurred to a tint */}
            {loaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  backgroundImage: `url("${book?.coverImage}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  filter: "blur(8px) saturate(1.3)",
                  transform: "scale(1.6)",
                }}
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(0,0,0,0.5), rgba(0,0,0,0.22) 45%, rgba(0,0,0,0.45))",
              }}
            />
            <span
              className="absolute top-[6%] left-[18%] right-[18%] h-px bg-[#d4a84b]/80"
              aria-hidden="true"
            />
            <span
              className="absolute bottom-[6%] left-[18%] right-[18%] h-px bg-[#d4a84b]/80"
              aria-hidden="true"
            />
            <span
              className="relative font-['Poppins'] font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis"
              style={{
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                fontSize: Math.max(8, Math.round(D * 0.36)),
                maxHeight: H * 0.78,
                letterSpacing: "0.04em",
                textShadow: "0 1px 2px rgba(0,0,0,0.6)",
              }}
            >
              {plainTitle(book?.title)}
            </span>
          </div>
        </div>
      </motion.div>

      {showBadge && (
        <motion.div
          key={`badge-${index}`}
          initial={reduced ? false : { opacity: 0, scale: 0.6, rotate: 10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { delay: 0.25, duration: 0.45, ease: "backOut" }
          }
          className="absolute top-1 sm:-top-3 -right-2 z-10 flex items-center gap-1 rounded-full bg-[#d4a84b] text-[#2a1c00] text-[10px] sm:text-xs font-bold px-2 py-1 shadow-lg pointer-events-none"
          style={{ letterSpacing: "0.02em" }}
        >
          <Gift className="w-3 h-3" strokeWidth={2.5} />
          <span>+1</span>
        </motion.div>
      )}
    </motion.button>
  );
};

const BookShelf3D = ({
  books = [],
  isActive = true,
  withBadge = true,
  alignClass = "items-end md:items-center pb-1 md:pb-0",
}) => {
  const reduced = useReducedMotion();
  const boxRef = useRef(null);
  const { width, height } = useBoxSize(boxRef);
  const shelfBooks = books.slice(0, MAX_BOOKS);
  const count = shelfBooks.length;

  const [openIndex, setOpenIndex] = useState(Math.floor((count - 1) / 2));
  const [paused, setPaused] = useState(false);
  const holdUntil = useRef(0);
  const selectBook = (i) => {
    holdUntil.current = Date.now() + MANUAL_HOLD_MS;
    setOpenIndex(i);
  };

  // Preload every cover, then reveal the shelf in one go.
  const coverKey = shelfBooks.map((b) => b?.coverImage || "").join("|");
  const [coversReady, setCoversReady] = useState(false);
  useEffect(() => {
    const urls = coverKey.split("|").filter(Boolean);
    let cancelled = false;
    let done = 0;
    setCoversReady(urls.length === 0);
    const finish = () => {
      done += 1;
      if (!cancelled && done >= urls.length) setCoversReady(true);
    };
    urls.forEach((url) => {
      const img = new Image();
      img.onload = finish;
      img.onerror = finish;
      img.src = url;
    });
    const timer = setTimeout(() => {
      if (!cancelled) setCoversReady(true);
    }, REVEAL_TIMEOUT_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [coverKey]);

  // Auto-cycle the open book while the slide is visible and not hovered.
  useEffect(() => {
    if (reduced || !isActive || paused || !coversReady || count < 2)
      return undefined;
    const id = setInterval(
      () => {
        if (Date.now() < holdUntil.current) return;
        setOpenIndex((i) => (i + 1) % count);
      },
      CYCLE_MS,
    );
    return () => clearInterval(id);
  }, [reduced, isActive, paused, coversReady, count]);

  if (!count) return null;

  // Largest book height that fits both the box height and width.
  const perBook = RATIO_WIDTH + (count - 1) * (RATIO_DEPTH + RATIO_GAP);
  const H = Math.max(
    60,
    Math.min(height * (height < 200 ? 0.7 : 0.84), (width * 0.94) / perBook),
  );
  const dims = { H, W: H * RATIO_WIDTH, D: H * RATIO_DEPTH };
  const gap = H * RATIO_GAP;
  const ready = width > 0 && height > 0;

  return (
    <div
      ref={boxRef}
      className={`relative h-full w-full flex justify-center ${alignClass}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
    >
      {ready && (
        <div
          className="relative flex flex-col items-center transition-opacity duration-500"
          style={{ opacity: coversReady ? 1 : 0 }}
        >
          <div
            className="flex items-end"
            style={{ gap, perspective: H * 5, perspectiveOrigin: "50% 40%" }}
          >
            {shelfBooks.map((book, i) => (
              <Book
                key={book.id ?? i}
                book={book}
                index={i}
                isOpen={i === openIndex}
                dims={dims}
                onSelect={selectBook}
                reduced={reduced}
                entered={(isActive || reduced) && coversReady}
                showBadge={withBadge && i === openIndex}
              />
            ))}
          </div>
          {/* Shelf plank + soft contact shadow */}
          <div
            aria-hidden="true"
            className="rounded-full"
            style={{
              width: "108%",
              height: Math.max(3, H * 0.025),
              marginTop: 2,
              background:
                "linear-gradient(90deg, rgba(181,137,41,0), #b58929 15%, #d4a84b 50%, #b58929 85%, rgba(181,137,41,0))",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              width: "90%",
              height: H * 0.08,
              marginTop: -2,
              background:
                "radial-gradient(50% 50% at 50% 0%, rgba(0,30,70,0.25), rgba(0,30,70,0))",
            }}
          />
        </div>
      )}
    </div>
  );
};

export default BookShelf3D;
