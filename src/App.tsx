import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import plan from "./data/plan.json";
import { PHOTO, PLACES, type Kind, type Place, type Point } from "./data/campus";

gsap.registerPlugin(useGSAP);

type Room = { id: string; name: string; building: string; x?: number; y?: number };
type Floor = {
  id: string;
  label: string;
  image?: string;
  width?: number;
  height?: number;
  buildings?: { id: string; hull: Point[] }[];
  rooms: Room[];
};
type Target = { placeId: string; floorId?: string; roomId?: string };
type Stat = { value: string; label: string };
type Box = { swatch: string; title: string; stats?: Stat[]; note?: string };

const GROUPS: { kind: Kind; label: string; icon: GlyphName; dot: string }[] = [
  { kind: "bygning", label: "Bygninger", icon: "bygning", dot: "#09369d" },
  { kind: "parkering", label: "Parkering", icon: "p", dot: "#1c8a46" },
  { kind: "indgang", label: "Indgange", icon: "indgang", dot: "#09369d" },
];

const floors = (plan.floors as Floor[]).filter((floor) => floor.rooms.length > 0);
const byId = new Map(PLACES.map((place) => [place.id, place]));

const SWATCH: Record<string, string> = {
  groen: "#1c8a46",
  blaa: "#1a5fd0",
  orange: "#e08a1e",
  personale: "#14233f",
  lad: "#0c5a32",
  bus: "#8a6914",
};

function fold(value: string) {
  return value
    .toLowerCase()
    .replaceAll("æ", "ae")
    .replaceAll("ø", "oe")
    .replaceAll("å", "aa")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function roomTitle(room: Room) {
  if (room.name === room.id) return `Lokale ${room.id}`;
  if (/^\d/.test(room.id)) return `${room.name} ${room.id}`;
  return room.name;
}

function joinDanish(items: string[]) {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} og ${items[items.length - 1]}`;
}

function floorsOf(building: string) {
  return floors.filter((floor) => floor.rooms.some((room) => room.building === building));
}

function center(shape: Point[]): Point {
  return [
    shape.reduce((sum, point) => sum + point[0], 0) / shape.length,
    shape.reduce((sum, point) => sum + point[1], 0) / shape.length,
  ];
}

function outline(shape: Point[]) {
  const [cx, cy] = center(shape);
  return shape
    .map(([x, y]) => {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      return `${(x + (dx / dist) * 0.008) * PHOTO.width},${(y + (dy / dist) * 0.008) * PHOTO.height}`;
    })
    .join(" ");
}

function swatchOf(place: Place) {
  if (place.id.startsWith("hc") || place.kind !== "parkering") return "#09369d";
  return SWATCH[place.id] ?? "#09369d";
}

function readLink(): Target | null {
  const params = new URLSearchParams(window.location.search);
  const lokale = params.get("lokale");
  if (lokale) {
    const needle = fold(lokale);
    for (const floor of floors) {
      const room = floor.rooms.find((item) => fold(item.id) === needle || fold(item.name) === needle);
      if (room) return { placeId: room.building, floorId: floor.id, roomId: room.id };
    }
  }
  const sted = params.get("sted");
  if (sted && byId.has(sted)) return { placeId: sted };
  return null;
}

export function App() {
  const initial = useMemo(() => readLink(), []);
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState<Target | null>(initial);
  const [hover, setHover] = useState<Target | null>(null);
  const [groups, setGroups] = useState<Record<Kind, boolean>>({
    bygning: true,
    parkering: true,
    indgang: true,
  });
  const [collapsed, setCollapsed] = useState(false);
  const dossierRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hitsRef = useRef<HTMLDivElement>(null);
  const hold = useRef<number | null>(null);
  const canHover = useRef(false);
  const needle = fold(query.trim());
  const shown = hover ?? pick;
  const box = shown ? describe(shown) : null;
  const dossier = pick && byId.get(pick.placeId)?.kind === "bygning" ? pick : null;
  const buildingFloors = dossier
    ? floors.filter((floor) => floor.rooms.some((room) => room.building === dossier.placeId))
    : [];
  const activeFloor = buildingFloors.find((floor) => floor.id === dossier?.floorId) ?? buildingFloors[0];
  const activeRoom = activeFloor?.rooms.find((room) => room.building === dossier?.placeId && room.id === dossier?.roomId);
  const anchor = shown ? center(byId.get(shown.placeId)?.shape ?? [[0.5, 0.5]]) : null;
  const above = (anchor?.[1] ?? 0) > 0.34;

  const placeHits = useMemo(() => {
    if (!needle) return [];
    return PLACES.filter((place) => fold(`${place.title} ${place.detail} ${place.mark ?? ""}`).includes(needle));
  }, [needle]);

  const roomHits = useMemo(() => {
    const tokens = needle.split(/\s+/).filter((token) => token && token !== "lokale" && token !== "bygning");
    if (!tokens.length) return [];
    const found: { floor: Floor; room: Room }[] = [];
    for (const floor of floors) {
      for (const room of floor.rooms) {
        const hay = fold(`${room.id} ${room.name} ${room.building} ${floor.label}`);
        if (tokens.every((token) => hay.includes(token))) found.push({ floor, room });
      }
    }
    return found.slice(0, 8);
  }, [needle]);

  useEffect(() => {
    const stage = sheetRef.current?.parentElement;
    if (!stage || !window.matchMedia("(max-width: 860px)").matches) return;
    const pill = sheetRef.current?.querySelector<HTMLElement>(".pill[data-on='true']");
    if (pill) pill.scrollIntoView({ inline: "center", block: "nearest" });
    else stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
  }, [shown?.placeId, shown?.roomId]);

  useEffect(() => setCollapsed(false), [dossier?.placeId, dossier?.floorId]);

  useEffect(() => {
    if (!dossier) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dossier]);

  useGSAP(
    () => {
      canHover.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".pill",
          { xPercent: -50, yPercent: -50, scale: 0.7, autoAlpha: 0 },
          {
            xPercent: -50,
            yPercent: -50,
            scale: 1,
            autoAlpha: 1,
            duration: 0.45,
            stagger: { amount: 0.4, from: "center" },
            ease: "power3.out",
          },
        );
      });
    },
    { scope: sheetRef },
  );

  useGSAP(
    () => {
      const node = cardRef.current;
      if (!node) return;
      const docked = window.matchMedia("(max-width: 860px)").matches;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const origin = above ? "50% 100%" : "50% 0%";
      if (reduced || docked) {
        gsap.set(node, { xPercent: docked ? 0 : -50, autoAlpha: 1, scale: 1, filter: "none" });
        return;
      }
      gsap.fromTo(
        node,
        { xPercent: -50, autoAlpha: 0, scale: 0.86, filter: "blur(8px)" },
        { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.34, ease: "power3.out", transformOrigin: origin },
      );
    },
    { dependencies: [shown?.placeId, shown?.roomId, shown?.floorId, above], scope: sheetRef, revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const node = dossierRef.current;
      if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(node, { y: 18 }, { y: 0, duration: 0.42, ease: "power3.out" });
    },
    { dependencies: [dossier?.placeId] },
  );

  useGSAP(
    () => {
      const node = hitsRef.current;
      if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        node,
        { autoAlpha: 0, y: -6, scale: 0.98 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.26, ease: "power3.out", transformOrigin: "0% 0%" },
      );
    },
    { dependencies: [needle], revertOnUpdate: true },
  );

  function preview(target: Target) {
    if (!canHover.current) return;
    if (hold.current) window.clearTimeout(hold.current);
    setHover(target);
  }

  function release() {
    if (!canHover.current) return;
    hold.current = window.setTimeout(() => setHover(null), 160);
  }

  function pin(target: Target) {
    if (hold.current) window.clearTimeout(hold.current);
    setHover(null);
    setQuery("");
    setPick(target);
    const place = byId.get(target.placeId);
    if (place) setGroups((current) => ({ ...current, [place.kind]: true }));
  }

  function chooseFloor(floorId: string) {
    if (!dossier) return;
    if (floorId === activeFloor?.id && !collapsed) {
      setCollapsed(true);
      return;
    }
    setCollapsed(false);
    setPick({ placeId: dossier.placeId, floorId });
  }

  function toggleGroup(kind: Kind) {
    setHover(null);
    setGroups((current) => ({ ...current, [kind]: !current[kind] }));
    setPick((current) => {
      const place = current ? byId.get(current.placeId) : null;
      return place?.kind === kind && groups[kind] ? null : current;
    });
  }

  return (
    <div className="app">
      <form
        className="find"
        onSubmit={(event) => {
          event.preventDefault();
          if (roomHits[0]) pin({ placeId: roomHits[0].room.building, floorId: roomHits[0].floor.id, roomId: roomHits[0].room.id });
          else if (placeHits[0]) pin({ placeId: placeHits[0].id });
        }}
      >
        <div className="find-bar">
          <span>KHS</span>
          <label htmlFor="find">Søg</label>
          <input
            id="find"
            value={query}
            placeholder="Søg lokale, zone eller bus"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")}>
              Ryd
            </button>
          )}
        </div>
        {needle && (
          <div className="hits" ref={hitsRef}>
            {placeHits.length + roomHits.length === 0 ? (
              <p>Intet matcher. Prøv 302, grøn zone eller bus.</p>
            ) : (
              <ul>
                {placeHits.map((place) => (
                  <li key={place.id}>
                    <button type="button" onClick={() => pin({ placeId: place.id })}>
                      <i style={{ background: swatchOf(place) }}>{glyphFor(place)}</i>
                      <span>{place.title}</span>
                    </button>
                  </li>
                ))}
                {roomHits.map(({ floor, room }) => (
                  <li key={`${floor.id}-${room.id}`}>
                    <button type="button" onClick={() => pin({ placeId: room.building, floorId: floor.id, roomId: room.id })}>
                      <i style={{ background: "#09369d" }}>{glyph("bygning")}</i>
                      <span>
                        {roomTitle(room)} · {floor.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>

      <div className="stage">
        <div
          className="sheet"
          ref={sheetRef}
          style={{ "--aspect": PHOTO.width / PHOTO.height } as React.CSSProperties}
          onClick={(event) => {
            const target = event.target as HTMLElement;
            if (target.tagName === "IMG") setPick(null);
          }}
        >
          <img src={PHOTO.src} alt="Køge Handelsskole set fra luften" />
          <svg className="overlay" viewBox={`0 0 ${PHOTO.width} ${PHOTO.height}`}>
            {PLACES.map((place) => (
              <polygon
                key={place.id}
                className="footprint"
                data-kind={place.kind}
                data-hide={groups[place.kind] ? "false" : "true"}
                data-on={shown?.placeId === place.id ? "true" : "false"}
                points={outline(place.shape)}
                style={{ "--tint": place.tint ?? "transparent" } as React.CSSProperties}
                onPointerEnter={() => preview({ placeId: place.id })}
                onPointerLeave={release}
                onClick={() => pin({ placeId: place.id })}
              >
                <title>{place.title}</title>
              </polygon>
            ))}
          </svg>
          {PLACES.map((place) => {
            const [x, y] = center(place.shape);
            const active = shown?.placeId === place.id;
            return (
              <button
                key={place.id}
                type="button"
                className="pill"
                data-hide={groups[place.kind] ? "false" : "true"}
                data-on={active ? "true" : "false"}
                style={{ left: `${x * 100}%`, top: `${y * 100}%`, "--dot": swatchOf(place) } as React.CSSProperties}
                onPointerEnter={() => preview({ placeId: place.id })}
                onPointerLeave={release}
                onClick={() => pin({ placeId: place.id })}
              >
                <i>{glyphFor(place)}</i>
                {place.mark ?? "Handicap"}
              </button>
            );
          })}
          {box && anchor && (!dossier || hover) && (
            <div
              className="callout"
              data-vert={above ? "above" : "below"}
              style={{ left: `${anchor[0] * 100}%`, top: `${anchor[1] * 100}%` }}
              onPointerEnter={() => shown && preview(shown)}
              onPointerLeave={release}
            >
              <div
                key={`${shown?.placeId}-${shown?.roomId ?? ""}`}
                ref={cardRef}
                className="card"
                style={{ "--swatch": box.swatch } as React.CSSProperties}
              >
                <header>
                  <i>{shown && glyphForTarget(shown)}</i>
                  {box.title}
                </header>
                {box.stats && (
                  <div className="stats">
                    {box.stats.map((stat) => (
                      <div key={stat.label}>
                        <strong>{stat.value}</strong>
                        <span>{stat.label}</span>
                      </div>
                    ))}
                  </div>
                )}
                {box.note && <p>{box.note}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
      {dossier && activeFloor && (
        <section className="dossier" ref={dossierRef} aria-label={`Bygning ${dossier.placeId}`}>
          <PlanCut floor={activeFloor} building={dossier.placeId} room={activeRoom} />
          <div className="dossier-title">
            <h2>{activeRoom ? roomTitle(activeRoom) : `Bygning ${dossier.placeId}`}</h2>
            <button type="button" onClick={() => setPick(null)} aria-label="Luk">
              {mini("close")}
            </button>
          </div>
          <p className="where">
            {mini("pin")}
            Bygning {dossier.placeId} · {addressOf(dossier.placeId)}
          </p>
          <p className="about">{blurb(dossier.placeId, activeFloor, activeRoom)}</p>
          <div className="facts">
            <div>
              <i>{mini("layers")}</i>
              <strong>{activeFloor.label}</strong>
              <span>Etage</span>
            </div>
            <div>
              <i>{mini("door")}</i>
              <strong>{activeRoom ? activeRoom.id : dossier.placeId}</strong>
              <span>{activeRoom ? "Lokale" : "Bygning"}</span>
            </div>
            <div>
              <i>{mini("rooms")}</i>
              <strong>{activeFloor.rooms.filter((room) => room.building === dossier.placeId).length}</strong>
              <span>Lokaler</span>
            </div>
          </div>
          <div className="floors">
            {buildingFloors.map((floor) => {
              const rooms = floor.rooms.filter((room) => room.building === dossier.placeId);
              const open = floor.id === activeFloor.id && !collapsed;
              return (
                <div key={floor.id}>
                  <button
                    type="button"
                    className="floor-head"
                    aria-expanded={open}
                    onClick={() => chooseFloor(floor.id)}
                  >
                    {mini("chevron")}
                    {floor.label}
                    <em>{rooms.length}</em>
                  </button>
                  <div className="fold" data-open={open ? "true" : "false"}>
                    <div>
                      <div className="rooms">
                        {rooms.map((room) => (
                          <button
                            key={room.id}
                            type="button"
                            data-on={activeRoom?.id === room.id && floor.id === activeFloor.id ? "true" : "false"}
                            onClick={() => pin({ placeId: dossier.placeId, floorId: floor.id, roomId: room.id })}
                          >
                            {room.name === room.id ? room.id : roomTitle(room)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="source">Plantegning, marts 2025</p>
        </section>
      )}
      <div className="filters">
        {GROUPS.map((group) => (
          <button
            key={group.kind}
            type="button"
            className="filter"
            data-on={groups[group.kind] ? "true" : "false"}
            aria-pressed={groups[group.kind]}
            onClick={() => toggleGroup(group.kind)}
          >
            <i style={{ background: group.dot }}>{glyph(group.icon)}</i>
            {group.label}
          </button>
        ))}
      </div>
    </div>
  );
}

type GlyphName = "p" | "hc" | "bus" | "el" | "bygning" | "indgang";

function glyphFor(place: Place) {
  return glyph(glyphName(place));
}

function glyphForTarget(target: Target) {
  if (target.roomId) return glyph("bygning");
  const place = byId.get(target.placeId);
  return place ? glyphFor(place) : glyph("bygning");
}

function glyphName(place: Place): GlyphName {
  if (place.id.startsWith("hc")) return "hc";
  if (place.id === "bus") return "bus";
  if (place.id === "lad") return "el";
  if (place.kind === "bygning") return "bygning";
  if (place.kind === "indgang") return "indgang";
  return "p";
}

function glyph(name: GlyphName) {
  const box = { viewBox: "0 0 16 16", "aria-hidden": true as const };
  if (name === "p") {
    return (
      <svg {...box}>
        <path
          fill="currentColor"
          d="M5.1 13V3h4.15a3.2 3.2 0 0 1 0 6.4H6.7V13H5.1zm1.6-5.1h2.35a1.65 1.65 0 0 0 0-3.3H6.7v3.3z"
        />
      </svg>
    );
  }
  if (name === "hc") {
    return (
      <svg {...box}>
        <circle cx="9.4" cy="2.7" r="1.25" fill="currentColor" />
        <path
          fill="currentColor"
          d="M7.15 4.7h2.7l.15.7h2.15v1.15H10.2l-.35 1.15.85.25.7-1.15h1.15v1.15h-.7l-1.15 1.9a3.15 3.15 0 1 1-1.35-.85l.35-1.05H7.15V4.7zM6.55 10.1a2 2 0 1 0 1.55 1.95 2 2 0 0 0-1.55-1.95z"
        />
      </svg>
    );
  }
  if (name === "bus") {
    return (
      <svg {...box}>
        <path
          fill="currentColor"
          d="M3.1 3.4h9.8c.7 0 1.2.5 1.2 1.2v5.6H1.9V4.6c0-.7.5-1.2 1.2-1.2zm.2 8a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm9.4 0a1.25 1.25 0 1 0 .1 2.5 1.25 1.25 0 0 0-.1-2.5zM3.2 5.1h9.6v2.3H3.2V5.1z"
        />
      </svg>
    );
  }
  if (name === "el") {
    return (
      <svg {...box}>
        <path fill="currentColor" d="M9.15 1.4 3.7 9.1h3.15L6.2 14.6 12.4 6.7H9.05l.1-5.3z" />
      </svg>
    );
  }
  if (name === "indgang") {
    return (
      <svg {...box}>
        <path
          fill="currentColor"
          d="M3.4 13.4V2.8h6.3c.9 0 1.6.7 1.6 1.6v8.9H3.4zm4.7-5.15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5z"
        />
      </svg>
    );
  }
  return (
    <svg {...box}>
      <path
        fill="currentColor"
        d="M2.4 13.5V6.1L8 2.4l5.6 3.7v7.4H2.4zm2.2-1.3h1.5V9.2H4.6v3zm3.1 0h1.6V8.1H7.7v4.1zm3.2 0H12V9.2h-1.1v3z"
      />
    </svg>
  );
}

function PlanCut({ floor, building, room }: { floor: Floor; building: string; room?: Room }) {
  const view = windowFor(floor, building);
  if (!view || !floor.image) return null;
  const here = room?.building === building && room.x != null && room.y != null;
  return (
    <div className="plan-cut" style={{ aspectRatio: (view.w * (floor.width ?? 1)) / (view.h * (floor.height ?? 1)) }}>
      <img
        src={planSrc(floor.image)}
        alt={`Plantegning af bygning ${building}, ${floor.label}`}
        style={{
          width: `${100 / view.w}%`,
          height: `${100 / view.h}%`,
          left: `${(-view.x / view.w) * 100}%`,
          top: `${(-view.y / view.h) * 100}%`,
        }}
      />
      {here && (
        <span
          className="plan-pin"
          style={{
            left: `${((room.x! - view.x) / view.w) * 100}%`,
            top: `${((room.y! - view.y) / view.h) * 100}%`,
          }}
        >
          {room.id}
        </span>
      )}
    </div>
  );
}

function windowFor(floor: Floor, building: string) {
  const hull = floor.buildings?.find((item) => item.id === building)?.hull;
  const spots = floor.rooms.filter((room) => room.building === building && room.x != null && room.y != null);
  const points = hull?.length ? hull : spots.map((room) => [room.x!, room.y!] as Point);
  if (!points.length || !floor.width || !floor.height) return null;
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of points) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const pad = 0.028;
  const x = Math.max(0, minX - pad);
  const y = Math.max(0, minY - pad);
  return { x, y, w: Math.min(1, maxX + pad) - x, h: Math.min(1, maxY + pad) - y };
}

function planSrc(image: string) {
  return `${import.meta.env.BASE_URL}${image.replace(/^\//, "")}`;
}

function addressOf(building: string) {
  if (building === "A") return "Uddannelsesvej 20, 4600 Køge";
  if (building === "J") return "Uddannelsesvej 22B, 4600 Køge";
  return "Køge Handelsskole, 4600 Køge";
}

function blurb(building: string, floor: Floor, room?: Room) {
  const place = room
    ? room.name === room.id
      ? `Lokale ${room.id} ligger på ${floor.label.toLowerCase()} i bygning ${building}.`
      : `${room.name} er lokale ${room.id} på ${floor.label.toLowerCase()} i bygning ${building}.`
    : `Bygning ${building} på ${floor.label.toLowerCase()}.`;
  return `${place} Skolen er åben hverdage 7.45–13.30.`;
}

function mini(name: "pin" | "layers" | "door" | "rooms" | "close" | "chevron") {
  const box = { viewBox: "0 0 16 16", "aria-hidden": true as const };
  if (name === "pin") {
    return (
      <svg {...box}>
        <path fill="currentColor" d="M8 1.4a4.1 4.1 0 0 0-4.1 4.1c0 3.1 4.1 8.1 4.1 8.1s4.1-5 4.1-8.1A4.1 4.1 0 0 0 8 1.4zm0 5.5a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8z" />
      </svg>
    );
  }
  if (name === "layers") {
    return (
      <svg {...box}>
        <path fill="currentColor" d="M8 2.2 2.4 5.1 8 8l5.6-2.9L8 2.2zm-5.6 4.5L8 9.6l5.6-2.9v1.6L8 11.2 2.4 8.3V6.7zm0 3.2L8 12.8l5.6-2.9v1.6L8 14.4l-5.6-2.9V9.9z" />
      </svg>
    );
  }
  if (name === "door") {
    return (
      <svg {...box}>
        <path fill="currentColor" d="M3.4 13.4V2.8h6.3c.9 0 1.6.7 1.6 1.6v8.9H3.4zm4.7-5.15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5z" />
      </svg>
    );
  }
  if (name === "rooms") {
    return (
      <svg {...box}>
        <path fill="currentColor" d="M2.2 2.2h5v5h-5v-5zm6.6 0h5v5h-5v-5zM2.2 8.8h5v5h-5v-5zm6.6 0h5v5h-5v-5z" />
      </svg>
    );
  }
  if (name === "chevron") {
    return (
      <svg {...box}>
        <path fill="currentColor" d="M3.4 6.1 8 10.6l4.6-4.5-1.1-1.1L8 8.4 4.5 5z" />
      </svg>
    );
  }
  return (
    <svg {...box}>
      <path fill="currentColor" d="M4.1 3.3 8 7.2l3.9-3.9 1.1 1.1L9.1 8.3l3.9 3.9-1.1 1.1L8 9.4l-3.9 3.9-1.1-1.1 3.9-3.9-3.9-3.9z" />
    </svg>
  );
}

function describe(target: Target): Box | null {
  if (target.roomId && target.floorId) {
    const floor = floors.find((item) => item.id === target.floorId);
    const room = floor?.rooms.find((item) => item.id === target.roomId);
    if (floor && room) {
      const named = room.name !== room.id;
      return {
        swatch: "#09369d",
        title: `Bygning ${room.building}`,
        stats: [
          { value: floor.label, label: "Etage" },
          { value: named ? room.name : room.id, label: named ? room.id : "Lokale" },
        ],
      };
    }
  }
  const place = byId.get(target.placeId);
  if (!place) return null;
  const swatch = swatchOf(place);
  if (place.kind === "bygning") {
    return { swatch, title: place.title, note: joinDanish(floorsOf(place.id).map((floor) => floor.label)) };
  }
  if (place.id === "groen" || place.id === "blaa" || place.id === "orange") {
    return { swatch, title: place.title, note: place.detail.replace(/\.$/, "") };
  }
  if (place.id === "lad" || place.id.startsWith("gaest")) {
    return {
      swatch,
      title: place.title,
      stats: [
        { value: "2 timer", label: "Maks" },
        { value: "P-skive", label: "Husk" },
      ],
      note: place.id === "lad" ? "Kun el- og hybrid under opladning" : "Gæsteparkering",
    };
  }
  return { swatch, title: place.title, note: place.detail.replace(/\.$/, "") };
}
