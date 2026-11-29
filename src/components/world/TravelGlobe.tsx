"use client";
// The 3D Earth for Study Travel: real day/night lighting (NASA Blue Marble + Black Marble, sun position from the clock),
// a glowing great-circle route, a travelling light and cinematic camera moves. Built on globe.gl (three.js).
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { GlobeInstance } from "globe.gl";
import type { ShaderMaterial } from "three";
import { along, distanceKm, type Place } from "@/lib/studyTravel";

const VERT = `
varying vec3 vNormal; varying vec2 vUv;
void main() { vNormal = normalize(normalMatrix * normal); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// day and night textures blended by the angle to the sun, with a warm glow along the terminator
const FRAG = `
#define PI 3.141592653589793
uniform sampler2D dayTexture; uniform sampler2D nightTexture; uniform vec2 sunPosition; uniform vec2 globeRotation;
varying vec3 vNormal; varying vec2 vUv;
float toRad(in float a) { return a * PI / 180.0; }
vec3 polar(in vec2 c) { float t = toRad(90.0 - c.x); float p = toRad(90.0 - c.y); return vec3(sin(p) * cos(t), cos(p), sin(p) * sin(t)); }
void main() {
  float lo = toRad(globeRotation.x); float la = -toRad(globeRotation.y);
  mat3 rx = mat3(1, 0, 0, 0, cos(la), -sin(la), 0, sin(la), cos(la));
  mat3 ry = mat3(cos(lo), 0, sin(lo), 0, 1, 0, -sin(lo), 0, cos(lo));
  vec3 sun = rx * ry * polar(sunPosition);
  float i = dot(normalize(vNormal), normalize(sun));
  vec4 day = texture2D(dayTexture, vUv);
  vec4 night = texture2D(nightTexture, vUv) * 1.35;
  float k = smoothstep(-0.12, 0.12, i);
  vec4 c = mix(night, day, k);
  c.rgb += vec3(1.0, 0.62, 0.25) * 0.10 * (1.0 - abs(i) * 6.0) * step(abs(i), 0.16);
  gl_FragColor = c;
}`;

/** Where the sun is overhead right now: [lng, lat]. */
function sunNow(d = new Date()) {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const day = (d.getTime() - start) / 86_400_000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60;
  return [-15 * (hours - 12), decl] as const;
}

/** Arc height for a trip (longer trips arc higher); the same number is given to globe.gl's arcs. */
const arcAlt = (a: Place, b: Place) => Math.min(0.32, Math.max(0.03, distanceKm(a, b) / 14_000));
type Arc = { startLat: number; startLng: number; endLat: number; endLng: number; alt: number;
  color: string | string[]; stroke: number; dash: number; gap: number; anim: number };
const arcOf = (a: Place, b: Place, look: Pick<Arc, "color" | "stroke" | "dash" | "gap" | "anim">): Arc =>
  ({ startLat: a.lat, startLng: a.lon, endLat: b.lat, endLng: b.lon, alt: arcAlt(a, b), ...look });

export type GlobeStage = "idle" | "picking" | "journey" | "arrived";

export default function TravelGlobe({ from, to, p, stage }: { from: Place | null; to: Place | null; p: number; stage: GlobeStage }) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<GlobeInstance | null>(null);
  const traveller = useRef({ t: 0 });
  const three = useRef<typeof import("three") | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // ---- create the globe once (client only: three.js needs the browser)
  useEffect(() => {
    const el = host.current;
    let dead = false;
    let ro: ResizeObserver | null = null;
    let sunTimer = 0;
    (async () => {
      try {
        const test = document.createElement("canvas");
        if (!test.getContext("webgl2") && !test.getContext("webgl")) throw new Error("no webgl");
        const [{ default: Globe }, THREE] = await Promise.all([import("globe.gl"), import("three")]);
        if (dead || !host.current) return;
        three.current = THREE;
        const loader = new THREE.TextureLoader();
        const [day, night] = await Promise.all([loader.loadAsync("/globe/earth-blue-marble.jpg"), loader.loadAsync("/globe/earth-night.jpg")]);
        if (dead || !host.current) return;
        const material = new THREE.ShaderMaterial({
          uniforms: { dayTexture: { value: day }, nightTexture: { value: night }, sunPosition: { value: new THREE.Vector2(...sunNow()) }, globeRotation: { value: new THREE.Vector2() } },
          vertexShader: VERT, fragmentShader: FRAG,
        }) as ShaderMaterial;

        // a soft glowing light for the traveller
        const glow = document.createElement("canvas");
        glow.width = glow.height = 128;
        const g2 = glow.getContext("2d")!;
        const grad = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, "rgba(255,240,210,1)"); grad.addColorStop(0.25, "rgba(255,181,71,0.85)"); grad.addColorStop(1, "rgba(255,181,71,0)");
        g2.fillStyle = grad; g2.fillRect(0, 0, 128, 128);
        const glowTex = new THREE.CanvasTexture(glow);
        const makeTraveller = () => {
          const grp = new THREE.Group();
          grp.add(new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })));
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
          s.scale.set(9, 9, 1);
          grp.add(s);
          return grp;
        };

        const w = new Globe(host.current, { animateIn: true })
          .backgroundImageUrl("/globe/night-sky.png")
          .globeMaterial(material)
          .showAtmosphere(true).atmosphereColor("#8FB4FF").atmosphereAltitude(0.2)
          .onZoom(({ lng, lat }) => material.uniforms.globeRotation.value.set(lng, lat))
          // cities: pulsing rings + names
          .ringColor(() => (t: number) => `rgba(255,181,71,${1 - t})`)
          .ringMaxRadius((d: object) => (d as { big?: boolean }).big ? 7 : 3.2)
          .ringPropagationSpeed(2.2).ringRepeatPeriod(1300)
          .htmlElementsData([]).htmlAltitude(0.015)
          .htmlElement((d: object) => {
            const el = document.createElement("div");
            const { name, role } = d as { name: string; role: string };
            el.textContent = name;
            el.className = `globe-label globe-label-${role}`;
            return el;
          })
          // route: the same arc twice — dotted for the whole way, lit from the start up to the progress
          .arcStartLat("startLat").arcStartLng("startLng").arcEndLat("endLat").arcEndLng("endLng").arcAltitude("alt")
          .arcColor("color").arcStroke("stroke").arcDashLength("dash").arcDashGap("gap").arcDashInitialGap(0)
          .arcDashAnimateTime("anim").arcsTransitionDuration(0).arcCurveResolution(128)
          // the travelling light
          .objectLat("lat").objectLng("lng").objectAltitude("alt").objectThreeObject(makeTraveller);
        const c = w.controls();
        c.autoRotate = true; c.autoRotateSpeed = 0.35; c.enableDamping = true; c.minDistance = 130; c.maxDistance = 520;
        w.pointOfView({ lat: 22, lng: 45, altitude: 2.6 }, 0);
        // keep the globe clear of the planner panel: to the left on wide screens, lower on phones
        const size = () => {
          if (!host.current) return;
          const cw = host.current.clientWidth, ch = host.current.clientHeight;
          w.width(cw).height(ch).globeOffset([cw >= 900 ? -180 : 0, cw < 640 ? Math.round(ch * 0.22) : 0]);
        };
        size();
        ro = new ResizeObserver(size);
        ro.observe(host.current);
        sunTimer = window.setInterval(() => material.uniforms.sunPosition.value.set(...sunNow()), 60_000);
        world.current = w;
        setReady(true);
      } catch {
        if (!dead) setFailed(true);
      }
    })();
    return () => {
      dead = true;
      ro?.disconnect();
      window.clearInterval(sunTimer);
      world.current?._destructor();
      world.current = null;
      if (el) el.innerHTML = "";
    };
  }, []);

  // ---- places, route and camera
  useEffect(() => {
    const w = world.current;
    if (!w || !ready) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = reduce ? 0 : 2200;
    const labels = [from && { ...from, role: "from" }, to && { ...to, role: "to" }].filter(Boolean) as (Place & { role: string })[];
    w.htmlElementsData(labels.map((l) => ({ lat: l.lat, lng: l.lon, name: l.name, role: l.role })));
    w.ringsData(labels.map((l) => ({ lat: l.lat, lng: l.lon, big: stage === "arrived" && l.role === "to" })));
    const c = w.controls();
    if (from && to && stage !== "arrived") {
      c.autoRotate = false;
      const [lat, lng] = along(from, to, 0.5);
      const alt = Math.min(2.3, Math.max(0.8, 0.55 + distanceKm(from, to) / 5200));
      w.pointOfView({ lat, lng, altitude: alt }, ms);
    } else if (stage === "arrived" && to) {
      c.autoRotate = false;
      w.pointOfView({ lat: to.lat, lng: to.lon, altitude: 0.5 }, reduce ? 0 : 3000);
    } else if (from) {
      c.autoRotate = false;
      w.pointOfView({ lat: from.lat, lng: from.lon, altitude: 1.4 }, ms);
    } else {
      c.autoRotate = !reduce;
    }
  }, [ready, from, to, stage]);

  // ---- the traveller and the lit trail glide to the new progress
  useEffect(() => {
    const w = world.current;
    if (!w || !ready) return;
    if (!from || !to || stage === "picking" || stage === "idle") {
      w.objectsData([]);
      w.arcsData(from && to ? [arcOf(from, to, { color: ["rgba(169,156,255,0.35)", "rgba(169,156,255,1)"], stroke: 0.5, dash: 0.06, gap: 0.03, anim: 1800 })] : []);
      traveller.current.t = 0;
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const T = three.current!;
    const vec = (lat: number, lng: number, alt: number) => { const c = w.getCoords(lat, lng, alt); return new T.Vector3(c.x, c.y, c.z); };
    // the exact curve globe.gl draws for this arc, so the light sits on the line
    const h = arcAlt(from, to);
    const [m1, m2] = [0.25, 0.75].map((t) => along(from, to, t));
    const curve = new T.CubicBezierCurve3(vec(from.lat, from.lon, 0), vec(m1[0], m1[1], 1.5 * h), vec(m2[0], m2[1], 1.5 * h), vec(to.lat, to.lon, 0));
    const route = arcOf(from, to, { color: ["rgba(169,156,255,0.25)", "rgba(169,156,255,0.85)"], stroke: 0.3, dash: 0.015, gap: 0.012, anim: 0 });
    const trail = arcOf(from, to, { color: ["rgba(255,181,71,0.55)", "rgba(255,226,170,1)"], stroke: 0.9, dash: 0.0001, gap: 2, anim: 0 });
    const draw = (t: number) => {
      const g = w.toGeoCoords(curve.getPointAt(Math.min(1, Math.max(0, t))));
      w.objectsData([{ lat: g.lat, lng: g.lng, alt: g.altitude + 0.002 }]);
      trail.dash = Math.max(t, 0.0001);
      w.arcsData([route, trail]);
    };
    const target = stage === "arrived" ? 1 : p;
    const tw = gsap.to(traveller.current, {
      t: target, duration: reduce ? 0 : 2.4, ease: "power2.inOut",
      onUpdate: () => draw(traveller.current.t), onComplete: () => draw(target),
    });
    draw(traveller.current.t);
    return () => { tw.kill(); };
  }, [ready, from, to, p, stage]);

  return (
    <div className="absolute inset-0">
      {/* three.js places its label layer from the left, so the globe area is always left-to-right */}
      <div ref={host} dir="ltr" className="absolute inset-0" aria-hidden="true" />
      {!ready && !failed && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="globe-loader" role="status" aria-label="جارٍ تحميل الكرة الأرضية" />
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-[15px]" style={{ color: "#C3C7E0" }}>
          جهازك لا يدعم العرض ثلاثي الأبعاد. استخدم النسخة الخفيفة من رحلة المذاكرة.
        </div>
      )}
    </div>
  );
}
