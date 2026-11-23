"use client";
// Smart study room (design and first version by Hussah).
// The camera is optional, all processing happens in the browser, and no video or image is ever uploaded.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { BellRing, Camera, CameraOff, Clock, Coffee, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, CardHeader, Stat } from "@/components/ui";
import { summarize, type FocusEvent, type FocusEventType, type SessionSummary } from "@/lib/focusEvents";
import { FocusAlert } from "@/lib/focusAlert";
import {
  DEFAULT_SETTINGS, delayMs, getServerSettings, getSettings, playSound, stopSound, subscribeSettings,
  type AlertSound,
} from "@/lib/alertSounds";
import AlertSettings from "@/components/AlertSettings";
import { loadPhoneDetector, PHONE_MIN_CONF, type PhoneDetector } from "@/lib/phoneDetector";

// Keep the CDN files on the same version as the npm package, so they always match.
const MEDIAPIPE_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm";
const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// TEMPORARY drowsiness rule: MediaPipe's own blink score, until the team's eye-state model + PERCLOS
// (drowsiness_model in the models repo) is plugged in. These limits are starting values, not tested.
const DROWSY_MS = 2000; // eyes closed for more than 2 seconds
const AWAY_MS = 5000;   // face not visible for more than 5 seconds
const CLOSED = 0.55;    // blink score above this = eyes closed
const PHONE_EVERY_MS = 500; // run the phone model twice a second
const PHONE_HOLD_MS = 1500; // keep "phone" for a moment after the last detection, so the label does not flicker

type LiveState = "focus" | "drowsy" | "away" | "phone";

const STATE_LABEL: Record<LiveState, string> = {
  focus: "تبدو مركّزًا",
  drowsy: "تبدو متعبًا",
  away: "ابتعدت عن الشاشة",
  phone: "الجوال ظاهر",
};
const STATE_TONE: Record<LiveState, "evidence" | "warn" | "info" | "risk"> = {
  focus: "evidence",
  drowsy: "warn",
  away: "info",
  phone: "risk",
};

function mmss(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function StudyRoom() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const [state, setState] = useState<LiveState>("focus");
  const [shown, setShown] = useState({ elapsed: 0, focus: 0, phone: 0, drowsy: 0, away: 0, unfocused: 0, breakLeft: 0 });
  const alertCfg = useSyncExternalStore(subscribeSettings, getSettings, getServerSettings);
  const [sounds, setSounds] = useState<AlertSound[]>([]);
  const [alertOpen, setAlertOpen] = useState(false);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  // values updated every frame live in refs; the screen is refreshed twice a second
  const live = useRef({ startedAt: 0, trackedMs: 0, focusMs: 0, events: [] as FocusEvent[], camera: false });
  const stopRef = useRef<() => void>(() => {});
  // alert state read inside the camera loop
  const alertRef = useRef(new FocusAlert(delayMs(DEFAULT_SETTINGS)));
  const cfgRef = useRef(alertCfg);
  const soundsRef = useRef(sounds);
  const nextSound = useRef(0);

  useEffect(() => {
    cfgRef.current = alertCfg;
    alertRef.current.delayMs = delayMs(alertCfg);
  }, [alertCfg]);
  useEffect(() => { soundsRef.current = sounds; }, [sounds]);

  function fireAlert() {
    const list = soundsRef.current;
    let sound: AlertSound | null = null;
    if (list.length) {
      const i = cfgRef.current.order === "random"
        ? Math.floor(Math.random() * list.length)
        : nextSound.current++ % list.length;
      sound = list[i];
    }
    playSound(sound);
    setAlertOpen(true);
  }

  function backToStudy() {
    stopSound();
    alertRef.current.backToStudy();
    setAlertOpen(false);
  }

  function takeBreak() {
    stopSound();
    alertRef.current.takeBreak(performance.now());
    setAlertOpen(false);
  }

  async function start() {
    setError(null);
    setSummary(null);
    setSaveNote(null);
    setAlertOpen(false);
    alertRef.current = new FocusAlert(delayMs(cfgRef.current));
    setStarting(true);
    live.current = { startedAt: Date.now(), trackedMs: 0, focusMs: 0, events: [], camera: false };

    let stream: MediaStream | null = null;
    let landmarker: FaceLandmarker | null = null;
    let phoneDet: PhoneDetector | null = null;
    if (cameraOn) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
        const files = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
        landmarker = await FaceLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: FACE_MODEL },
          runningMode: "VIDEO",
          outputFaceBlendshapes: true,
        });
        try {
          phoneDet = await loadPhoneDetector();
        } catch {
          setError("تعذّر تحميل نموذج كشف الجوال. باقي الغرفة يعمل.");
        }
      } catch (e) {
        stream?.getTracks().forEach((t) => t.stop());
        stream = null;
        landmarker = null;
        const denied = e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "SecurityError");
        setError(denied
          ? "لم يُسمح بالكاميرا. الجلسة تعمل بدون كاميرا، ونحسب وقت الجلسة فقط."
          : "تعذّر تشغيل الكاميرا. الجلسة تعمل بدون كاميرا، ونحسب وقت الجلسة فقط.");
      }
    }
    live.current.camera = landmarker !== null;
    setTracking(landmarker !== null);
    setStarting(false);
    setRunning(true);

    let last = performance.now();
    let closedSince = 0;
    let noFaceSince = 0;
    let lastPhoneCheck = 0;
    let phoneBusy = false;
    let phoneSeenAt = -Infinity;
    let current: LiveState = "focus";
    let raf = 0;

    const loop = () => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      let next: LiveState = "focus";

      if (landmarker && videoRef.current && videoRef.current.readyState >= 2) {
        const res = landmarker.detectForVideo(videoRef.current, now);
        const face = res.faceBlendshapes?.[0]?.categories;
        if (!face) {
          noFaceSince ||= now;
          if (now - noFaceSince > AWAY_MS) next = "away";
        } else {
          noFaceSince = 0;
          const get = (n: string) => face.find((c) => c.categoryName === n)?.score ?? 0;
          const closed = (get("eyeBlinkLeft") + get("eyeBlinkRight")) / 2 > CLOSED;
          closedSince = closed ? closedSince || now : 0;
          if (closedSince && now - closedSince > DROWSY_MS) next = "drowsy";
        }
        // Phone: the team's YOLO phone/head model, twice a second, in the browser.
        if (phoneDet && !phoneBusy && now - lastPhoneCheck > PHONE_EVERY_MS) {
          lastPhoneCheck = now;
          phoneBusy = true;
          phoneDet.detect(videoRef.current)
            .then((conf) => { if (conf >= PHONE_MIN_CONF) phoneSeenAt = performance.now(); })
            .catch(() => {})
            .finally(() => { phoneBusy = false; });
        }
        if (now - phoneSeenAt < PHONE_HOLD_MS) next = "phone";
        live.current.trackedMs += dt;
        if (next === "focus") live.current.focusMs += dt;
        // not focused = tired, phone or away from the screen; alert only while the camera is tracking
        if (cfgRef.current.enabled && alertRef.current.update(now, next !== "focus")) fireAlert();
      }

      if (next !== current) {
        if (next !== "focus") live.current.events.push({ type: next as FocusEventType, at: Date.now() });
        current = next;
        setState(next);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const refresh = window.setInterval(() => {
      const ev = live.current.events;
      setShown({
        elapsed: Date.now() - live.current.startedAt,
        focus: live.current.focusMs,
        phone: ev.filter((e) => e.type === "phone").length,
        drowsy: ev.filter((e) => e.type === "drowsy").length,
        away: ev.filter((e) => e.type === "away").length,
        unfocused: alertRef.current.unfocusedMs(performance.now()),
        breakLeft: Math.max(0, alertRef.current.breakUntil - performance.now()),
      });
    }, 500);

    stopRef.current = () => {
      cancelAnimationFrame(raf);
      window.clearInterval(refresh);
      stream?.getTracks().forEach((t) => t.stop()); // really turn the camera off
      if (videoRef.current) videoRef.current.srcObject = null;
      landmarker?.close();
      phoneDet?.close();
      stopRef.current = () => {};
    };
  }

  async function stop() {
    stopRef.current();
    stopSound();
    setAlertOpen(false);
    setRunning(false);
    setTracking(false);
    setState("focus");
    const l = live.current;
    const s = summarize(l.startedAt, Date.now(), l.camera, l.trackedMs, l.focusMs, l.events);
    setSummary(s);
    try {
      // send the summary only: no video, no images
      const r = await fetch("/api/study-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      setSaveNote(r.ok ? null : "لم يُحفظ ملخص الجلسة.");
    } catch {
      setSaveNote("لم يُحفظ ملخص الجلسة (لا يوجد اتصال).");
    }
  }

  useEffect(() => () => { stopRef.current(); stopSound(); }, []);

  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader
          icon={<ShieldCheck className="size-[18px]" />}
          title="خصوصيتك أولًا"
          subtitle="تقديرات وليست أحكامًا. بياناتك تبقى لك."
        />
        <ul className="list-disc space-y-1 px-5 pb-5 pt-3 ps-10 text-[14px] text-muted">
          <li>الكاميرا اختيارية، وتُطفأ فعليًا عند إنهاء الجلسة.</li>
          <li>المعالجة على جهازك. لا يُرفع فيديو ولا صور، ويُحفظ ملخص الأرقام فقط.</li>
          <li>نتائج الغرفة لا تدخل في مؤشر الجاهزية ولا في ملفك، ولا تراها الشركات أو الجامعة.</li>
        </ul>
      </Card>

      <Card className="p-5">
        <label className="flex items-center gap-3 text-[14px] text-ink">
          <input
            type="checkbox"
            className="size-4 accent-[var(--primary)]"
            checked={cameraOn}
            disabled={running || starting}
            onChange={(e) => setCameraOn(e.target.checked)}
          />
          تفعيل الكاميرا (اختياري، المعالجة على جهازك ولا يُحفظ فيديو)
        </label>

        {error && <p role="alert" className="mt-3 rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <video
            ref={videoRef}
            muted
            playsInline
            aria-label="معاينة الكاميرا"
            className={tracking && running ? "w-48 rounded-xl border border-line" : "hidden"}
          />
          {running && (
            <div className="grid gap-2">
              <div className="flex items-center gap-2 text-[13px] text-muted">
                <Clock className="size-4" /> <span className="num">{mmss(shown.elapsed)}</span>
                {tracking
                  ? <Badge tone="evidence"><Camera className="size-3" /> الكاميرا تعمل</Badge>
                  : <Badge><CameraOff className="size-3" /> بدون كاميرا</Badge>}
              </div>
              {tracking
                ? <div aria-live="polite"><Badge tone={STATE_TONE[state]} className="px-3 py-1 text-[14px]">{STATE_LABEL[state]}</Badge></div>
                : <p className="text-[13px] text-muted">بدون كاميرا نحسب وقت الجلسة فقط، ولا نقدّر التركيز.</p>}
              {tracking && (
                <p className="text-[13px] text-muted">
                  وقت التركيز التقديري: <span className="num">{mmss(shown.focus)}</span> · الجوال: <span className="num">{shown.phone}</span> · النعاس: <span className="num">{shown.drowsy}</span>
                </p>
              )}
              {tracking && alertCfg.enabled && shown.breakLeft > 0 && (
                <p className="flex items-center gap-1 text-[13px] text-info">
                  <Coffee className="size-4" /> استراحة: باقي <span className="num">{mmss(shown.breakLeft)}</span>، التنبيه متوقف
                </p>
              )}
              {tracking && alertCfg.enabled && shown.breakLeft === 0 && !alertOpen && shown.unfocused >= 5000 && (
                <p className="text-[13px] text-warn">
                  غير مركّز منذ <span className="num">{mmss(shown.unfocused)}</span> · التنبيه بعد <span className="num">{mmss(delayMs(alertCfg))}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-5">
          <Button onClick={running ? stop : start} disabled={starting} variant={running ? "secondary" : "primary"}>
            {starting ? "جارٍ التشغيل…" : running ? "إنهاء الجلسة" : "ابدأ جلسة تركيز"}
          </Button>
        </div>
      </Card>

      {alertOpen && (
        <Card role="alertdialog" aria-labelledby="focus-alert-title" className="border-warn p-5">
          <h2 id="focus-alert-title" className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            <BellRing className="size-[18px] text-warn" /> ما كنت مركّزًا لمدة <span className="num">{mmss(delayMs(alertCfg))}</span>
          </h2>
          <p className="mt-1 text-[13px] text-muted">تبغى ترجع للمذاكرة، ولا تاخذ استراحة قصيرة؟</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={backToStudy}>رجعت أذاكر</Button>
            <Button variant="secondary" onClick={takeBreak}><Coffee className="size-4" /> استراحة 5 دقائق</Button>
          </div>
        </Card>
      )}

      <AlertSettings settings={alertCfg} sounds={sounds} onSounds={setSounds} />

      {summary && (
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold text-ink">ملخص الجلسة</h2>
          <p className="mt-0.5 text-[13px] text-muted">
            {summary.cameraUsed ? "تقديرات من الكاميرا على جهازك." : "جلسة بدون كاميرا: الوقت فقط."}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="مدة الجلسة" value={mmss(summary.endedAt - summary.startedAt)} />
            {summary.cameraUsed && <Stat label="وقت التركيز التقديري" value={mmss(summary.focusSeconds * 1000)} tone="evidence" />}
            {summary.cameraUsed && <Stat label="مرات الجوال" value={summary.phoneCount} />}
            {summary.cameraUsed && <Stat label="مرات النعاس" value={summary.drowsyCount} />}
          </div>
          {saveNote && <p className="mt-3 text-[12px] text-faint">{saveNote}</p>}
        </Card>
      )}
    </div>
  );
}
