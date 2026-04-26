import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import Hls from "hls.js";
import screenfull from "screenfull";
import {
	Play,
	Pause,
	RotateCcw,
	RotateCw,
	Volume1,
	Volume2,
	VolumeX,
	Maximize,
	Minimize,
	PictureInPicture2,
	Settings,
	Check,
	ChevronRight,
	ArrowLeft,
	AlertCircle,
	RefreshCw,
	Loader2,
} from "lucide-react";
import type { Lecture } from "@/types/course";
import { BaseStoreUrl } from "@/lib/storeApi";

interface CourseVideoProps {
	/** URL master.m3u8 đầy đủ */
	lecture: Lecture;
	qualities?: { label: string; path: string }[];
}

type SkipFeedback = "forward" | "backward" | null;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const clamp = (v: number, min: number, max: number) =>
	Math.max(min, Math.min(max, v));

const formatTime = (seconds: number) => {
	if (!isFinite(seconds) || seconds < 0) return "0:00";
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = Math.floor(seconds % 60)
		.toString()
		.padStart(2, "0");
	return h > 0 ? `${h}:${m.toString().padStart(2, "0")}:${s}` : `${m}:${s}`;
};

const CourseVideo: React.FC<CourseVideoProps> = ({
	lecture,
	qualities = [
		{ label: "1080p", path: "1080p/1080p.m3u8" },
		{ label: "720p", path: "720p/720p.m3u8" },
		{ label: "480p", path: "480p/480p.m3u8" },
	],
}) => {
	// master (Auto)
	const masterUrl = useMemo(() => {
		return `http://localhost:9111/videos/${lecture.asset?.id}/hls/master.m3u8`;
	}, [lecture.asset?.id]);

	const [currentUrl, setCurrentUrl] = useState(masterUrl);

	// Sync when lecture changes
	useEffect(() => {
		setCurrentUrl(masterUrl);
		// Reset selected quality to Auto when lecture changes
		setSelectedQuality("Auto");
	}, [masterUrl]);

	// Dynamic qualities from manifest (for UI & Native fallback)
	const [manifestQualities, setManifestQualities] = useState<
		{ label: string; path: string }[]
	>([]);

	useEffect(() => {
		if (!masterUrl) return;
		// Fetch manifest to detect available qualities
		fetch(masterUrl)
			.then((res) => res.text())
			.then((text) => {
				const lines = text.split("\n");
				const detected: { label: string; path: string }[] = [];
				for (let i = 0; i < lines.length; i++) {
					const line = lines[i];
					// Match RESOLUTION=...x1080
					if (line.includes("RESOLUTION=")) {
						const match = line.match(/RESOLUTION=\d+x(\d+)/);
						const height = match ? match[1] : null;
						const path = lines[i + 1]?.trim();
						if (height && path && !path.startsWith("#")) {
							detected.push({
								label: `${height}p`,
								path: path,
							});
						}
					}
				}
				// Sort highest resolution first
				setManifestQualities(
					detected.sort(
						(a, b) => parseInt(b.label) - parseInt(a.label),
					),
				);
			})
			.catch(() => {
				// Fallback or empty if error
				setManifestQualities([]);
			});
	}, [masterUrl]);
	const containerRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const hlsRef = useRef<Hls | null>(null);

	const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const waitingTimerRef = useRef<number | null>(null);
	const resumePlayAfterAttachRef = useRef(false);

	const progressRef = useRef<HTMLDivElement>(null);
	const dragActiveRef = useRef(false);
	const pendingResumeTimeRef = useRef<number>(0);

	// Playback
	const [playing, setPlaying] = useState(false);
	const [muted, setMuted] = useState(false);
	const [volume, setVolume] = useState(0.8);
	const [prevVolume, setPrevVolume] = useState(0.8);

	const [duration, setDuration] = useState(0);
	const [currentTime, setCurrentTime] = useState(0);
	const [played, setPlayed] = useState(0); // 0..1
	const [buffered, setBuffered] = useState(0); // 0..1

	const [playbackRate, setPlaybackRate] = useState(1);

	const [isFullscreen, setIsFullscreen] = useState(false);
	const [isPiP, setIsPiP] = useState(false);

	// UI
	const [showControls, setShowControls] = useState(true);
	const [showSettings, setShowSettings] = useState(false);
	const [showQuality, setShowQuality] = useState(false);
	const [showVolume, setShowVolume] = useState(false);

	const [selectedQuality, setSelectedQuality] = useState("Auto");

	const [buffering, setBuffering] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [skipFeedback, setSkipFeedback] = useState<SkipFeedback>(null);

	const [hoverTime, setHoverTime] = useState<number | null>(null);
	const [hoverX, setHoverX] = useState(0);

	const [seeking, setSeeking] = useState(false);

	const VolumeIcon = useMemo(() => {
		return muted || volume === 0
			? VolumeX
			: volume < 0.5
				? Volume1
				: Volume2;
	}, [muted, volume]);

	const resetControlsTimer = useCallback(() => {
		setShowControls(true);
		if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
		if (playing) {
			controlsTimerRef.current = setTimeout(
				() => setShowControls(false),
				2500,
			);
		}
	}, [playing]);

	const lastMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

	const handleMouseMove = useCallback(
		(e: React.MouseEvent) => {
			const { clientX, clientY } = e;
			if (
				Math.abs(clientX - lastMouseRef.current.x) < 2 &&
				Math.abs(clientY - lastMouseRef.current.y) < 2
			) {
				return;
			}
			lastMouseRef.current = { x: clientX, y: clientY };
			resetControlsTimer();
		},
		[resetControlsTimer]
	);

	const setBufferingDebounced = useCallback((next: boolean) => {
		if (waitingTimerRef.current) {
			window.clearTimeout(waitingTimerRef.current);
			waitingTimerRef.current = null;
		}
		if (!next) {
			setBuffering(false);
			return;
		}
		waitingTimerRef.current = window.setTimeout(() => {
			setBuffering(true);
		}, 200);
	}, []);

	const destroyHls = useCallback(() => {
		if (hlsRef.current) {
			try {
				hlsRef.current.destroy();
			} catch {}
			hlsRef.current = null;
		}
	}, []);

	const readMetrics = useCallback(() => {
		const v = videoRef.current;
		if (!v) return;

		const d = v.duration || 0;
		const t = v.currentTime || 0;

		setCurrentTime(t);
		if (d > 0 && isFinite(d)) {
			setDuration(d);
			if (!dragActiveRef.current) setPlayed(clamp01(t / d));

			let bufEnd = 0;
			try {
				const br = v.buffered;
				if (br && br.length) {
					for (let i = 0; i < br.length; i++) {
						const start = br.start(i);
						const end = br.end(i);
						if (t >= start && t <= end) {
							bufEnd = end;
							break;
						}
						bufEnd = Math.max(bufEnd, end);
					}
				}
			} catch {}

			setBuffered(clamp01(bufEnd / d));
		} else {
			setDuration(0);
			setBuffered(0);
			if (!dragActiveRef.current) setPlayed(0);
		}
	}, []);

	const attachSource = useCallback(
		(url: string, resumeAt?: number) => {
			const video = videoRef.current;
			if (!video) return;

			setError(null);
			setBufferingDebounced(true);

			destroyHls();

			const canNativeHls =
				video.canPlayType("application/vnd.apple.mpegurl") !== "";

			if (canNativeHls) {
				video.src = url;
				video.load();

				const onLoadedMeta = () => {
					try {
						const d = video.duration || 0;
						if (resumeAt != null && isFinite(resumeAt) && d > 0) {
							video.currentTime = clamp(resumeAt, 0, d);
						}
					} catch {}
					setBufferingDebounced(false);

					if (resumePlayAfterAttachRef.current) {
						resumePlayAfterAttachRef.current = false;
						void video.play().catch(() => {});
					}

					video.removeEventListener("loadedmetadata", onLoadedMeta);
				};

				video.addEventListener("loadedmetadata", onLoadedMeta);
				return;
			}

			if (Hls.isSupported()) {
				const hls = new Hls({
					backBufferLength: 30,
					maxBufferLength: 30,
					maxMaxBufferLength: 60,
					maxBufferHole: 0.3,
					lowLatencyMode: false,
					capLevelToPlayerSize: true,
					startLevel: -1,
				});

				hlsRef.current = hls;
				hls.attachMedia(video);

				hls.on(Hls.Events.MEDIA_ATTACHED, () => {
					hls.loadSource(url);
				});

				hls.on(Hls.Events.MANIFEST_PARSED, () => {
					setBufferingDebounced(false);

					try {
						const d = video.duration || 0;
						if (resumeAt != null && isFinite(resumeAt) && d > 0) {
							video.currentTime = clamp(resumeAt, 0, d);
						}
					} catch {}

					if (resumePlayAfterAttachRef.current) {
						resumePlayAfterAttachRef.current = false;
						void video.play().catch(() => {});
					}
				});

				hls.on(Hls.Events.ERROR, (_evt, data) => {
					if (!data?.fatal) return;

					if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
						try {
							hls.startLoad();
							return;
						} catch {}
					}

					if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
						try {
							hls.recoverMediaError();
							return;
						} catch {}
					}

					setError("Không thể tải video. Vui lòng thử lại.");
					setBufferingDebounced(false);
				});

				return;
			}

			video.src = url;
			video.load();
			setBufferingDebounced(false);
		},
		[destroyHls, setBufferingDebounced],
	);

	// Apply audio/rate props to video element
	useEffect(() => {
		const v = videoRef.current;
		if (!v) return;
		v.muted = muted;
		v.volume = muted ? 0 : volume;
		v.playbackRate = playbackRate;
	}, [muted, volume, playbackRate]);

	// Initial attach + url changes (keep it)
	useEffect(() => {
		const resumeAt = pendingResumeTimeRef.current;
		attachSource(currentUrl, resumeAt);
		pendingResumeTimeRef.current = 0; // Reset after use
		return () => destroyHls();
	}, [attachSource, currentUrl, destroyHls]);

	// Fullscreen sync
	useEffect(() => {
		const handler = () => setIsFullscreen(!!screenfull.isFullscreen);
		if (screenfull.isEnabled) screenfull.on("change", handler);
		return () => {
			if (screenfull.isEnabled) screenfull.off("change", handler);
		};
	}, []);

	// Video events
	useEffect(() => {
		const v = videoRef.current;
		if (!v) return;

		const onLoadedMeta = () => {
			setDuration(v.duration || 0);
			readMetrics();
		};

		const onPlay = () => {
			setPlaying(true);
			setError(null);
			setBufferingDebounced(false);
			resetControlsTimer();
		};

		const onPause = () => {
			setPlaying(false);
			setBufferingDebounced(false);
			resetControlsTimer();
			readMetrics();
		};

		const onWaiting = () => {
			// debounce để tránh nháy khi play/pause
			setBufferingDebounced(true);
		};

		const onPlaying = () => {
			setBufferingDebounced(false);
		};

		const onEnded = () => {
			setPlaying(false);
			setBufferingDebounced(false);
			readMetrics();
		};

		const onError = () => {
			setError("Không thể tải video. Vui lòng thử lại.");
			setBufferingDebounced(false);
		};

		const onTimeUpdate = () => {
			readMetrics();
		};

		const onProgress = () => {
			readMetrics();
		};

		v.addEventListener("loadedmetadata", onLoadedMeta);
		v.addEventListener("play", onPlay);
		v.addEventListener("pause", onPause);
		v.addEventListener("waiting", onWaiting);
		v.addEventListener("playing", onPlaying);
		v.addEventListener("ended", onEnded);
		v.addEventListener("error", onError);
		v.addEventListener("timeupdate", onTimeUpdate);
		v.addEventListener("progress", onProgress);

		return () => {
			v.removeEventListener("loadedmetadata", onLoadedMeta);
			v.removeEventListener("play", onPlay);
			v.removeEventListener("pause", onPause);
			v.removeEventListener("waiting", onWaiting);
			v.removeEventListener("playing", onPlaying);
			v.removeEventListener("ended", onEnded);
			v.removeEventListener("error", onError);
			v.removeEventListener("timeupdate", onTimeUpdate);
			v.removeEventListener("progress", onProgress);

			if (waitingTimerRef.current)
				window.clearTimeout(waitingTimerRef.current);
			waitingTimerRef.current = null;
		};
	}, [
		readMetrics,
		resetControlsTimer,
		setBufferingDebounced,
	]);

	// Auto-hide controls
	useEffect(() => {
		resetControlsTimer();
		return () => {
			if (controlsTimerRef.current)
				clearTimeout(controlsTimerRef.current);
		};
	}, [playing, resetControlsTimer]);

	// Actions
	const handlePlayPause = useCallback(() => {
		const v = videoRef.current;
		if (!v) return;

		// tránh “giật” do spinner: không bật buffering ngay khi click
		if (v.paused) void v.play().catch(() => {});
		else v.pause();
	}, []);

	const handleToggleMute = useCallback(() => {
		const v = videoRef.current;
		if (!v) return;

		if (muted) {
			setMuted(false);
			v.muted = false;
			v.volume = prevVolume;
			setVolume(prevVolume);
		} else {
			setPrevVolume(volume);
			setMuted(true);
			v.muted = true;
		}
	}, [muted, prevVolume, volume]);

	const setVolumeSafe = useCallback((pct: number) => {
		const v = videoRef.current;
		if (!v) return;

		const next = clamp01(pct);
		setVolume(next);
		v.volume = next;
		if (next > 0) {
			setMuted(false);
			v.muted = false;
		}
	}, []);

	const seekToTime = useCallback(
		(t: number) => {
			const v = videoRef.current;
			if (!v) return;

			const d = v.duration || 0;
			if (!d || !isFinite(d)) return;

			const next = clamp(t, 0, d);
			try {
				v.currentTime = next;
			} catch {}
			readMetrics();
		},
		[readMetrics],
	);

	const seekRelative = useCallback(
		(sec: number) => {
			const v = videoRef.current;
			if (!v) return;
			seekToTime((v.currentTime || 0) + sec);
			setSkipFeedback(sec > 0 ? "forward" : "backward");
			window.setTimeout(() => setSkipFeedback(null), 650);
		},
		[seekToTime],
	);

	const handleToggleFullscreen = useCallback(() => {
		if (containerRef.current && screenfull.isEnabled) {
			screenfull.toggle(containerRef.current);
		}
	}, []);

	const handleTogglePiP = useCallback(async () => {
		try {
			const v = videoRef.current;
			if (!v) return;

			if (document.pictureInPictureElement) {
				await document.exitPictureInPicture();
				setIsPiP(false);
			} else {
				await v.requestPictureInPicture();
				setIsPiP(true);
			}
		} catch {}
	}, []);

	// Keyboard
	useEffect(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (
				["INPUT", "TEXTAREA"].includes(
					(e.target as HTMLElement)?.tagName,
				)
			)
				return;

			switch (e.code) {
				case "Space":
				case "KeyK":
					e.preventDefault();
					handlePlayPause();
					break;
				case "ArrowRight":
					e.preventDefault();
					seekRelative(10);
					break;
				case "ArrowLeft":
					e.preventDefault();
					seekRelative(-10);
					break;
				case "ArrowUp":
					e.preventDefault();
					setVolumeSafe(volume + 0.1);
					break;
				case "ArrowDown":
					e.preventDefault();
					setVolumeSafe(volume - 0.1);
					break;
				case "KeyM":
					handleToggleMute();
					break;
				case "KeyF":
					handleToggleFullscreen();
					break;
				case "KeyP":
					handleTogglePiP();
					break;
			}
		};

		window.addEventListener("keydown", handleKey);
		return () => window.removeEventListener("keydown", handleKey);
	}, [
		handlePlayPause,
		handleToggleFullscreen,
		handleToggleMute,
		handleTogglePiP,
		seekRelative,
		setVolumeSafe,
		volume,
	]);

	// Progress (pointer) — mượt, không commit seek liên tục khi kéo
	const pctFromClientX = useCallback((clientX: number) => {
		const el = progressRef.current;
		if (!el) return 0;
		const rect = el.getBoundingClientRect();
		return clamp01((clientX - rect.left) / rect.width);
	}, []);

	const previewPct = useCallback(
		(pct: number) => {
			const d = videoRef.current?.duration || duration || 0;
			setPlayed(pct);
			setHoverTime(d > 0 ? pct * d : null);
		},
		[duration],
	);

	const commitSeekPct = useCallback(
		(pct: number) => {
			const d = videoRef.current?.duration || duration || 0;
			if (!d) return;
			seekToTime(pct * d);
		},
		[duration, seekToTime],
	);

	const handleProgressPointerDown = useCallback(
		(e: React.PointerEvent<HTMLDivElement>) => {
			(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
			dragActiveRef.current = true;
			setSeeking(true);

			const pct = pctFromClientX(e.clientX);
			previewPct(pct);
		},
		[pctFromClientX, previewPct],
	);

	const handleProgressPointerMove = useCallback(
		(e: React.PointerEvent<HTMLDivElement>) => {
			const el = progressRef.current;
			if (!el) return;

			const rect = el.getBoundingClientRect();
			const x = clamp(e.clientX - rect.left, 0, rect.width);
			setHoverX(x);

			const pct = clamp01(x / rect.width);
			const d = videoRef.current?.duration || duration || 0;
			setHoverTime(d > 0 ? pct * d : null);

			if (!dragActiveRef.current) return;
			previewPct(pct);
		},
		[duration, previewPct],
	);

	const handleProgressPointerUp = useCallback(
		(e: React.PointerEvent<HTMLDivElement>) => {
			dragActiveRef.current = false;
			setSeeking(false);

			const pct = pctFromClientX(e.clientX);
			previewPct(pct);
			commitSeekPct(pct);
		},
		[commitSeekPct, pctFromClientX, previewPct],
	);

	const handleProgressPointerLeave = useCallback(() => {
		setHoverTime(null);
		if (dragActiveRef.current) {
			dragActiveRef.current = false;
			setSeeking(false);
		}
	}, []);

	// Quality switch — giữ time + trạng thái play, không nháy
	const handleQualityChange = useCallback(
		(label: string, path?: string) => {
			const v = videoRef.current;
			if (!v) return;

			setSelectedQuality(label);
			setShowQuality(false);
			setShowSettings(false);

			if (hlsRef.current) {
				// Hls.js seamless switch
				const levelIndex = hlsRef.current.levels.findIndex(
					(lvl) => `${lvl.height}p` === label,
				);
				// levelIndex will be -1 for "Auto", which is exactly what hls.currentLevel expects
				hlsRef.current.currentLevel = levelIndex;
			} else {
				// Native HLS: Must switch URL
				const wasPlaying = !v.paused;
				const resumeAt = v.currentTime;
				pendingResumeTimeRef.current = resumeAt;

				const baseUrl = masterUrl.substring(
					0,
					masterUrl.lastIndexOf("/") + 1,
				);
				const nextUrl = label === "Auto" ? masterUrl : `${baseUrl}${path}`;

				setCurrentUrl(nextUrl);
				resumePlayAfterAttachRef.current = wasPlaying;
			}
		},
		[attachSource, masterUrl],
	);

	const retry = useCallback(() => {
		const v = videoRef.current;
		const resumeAt = v?.currentTime ?? 0;
		const wasPlaying = v ? !v.paused : true;

		setError(null);
		resumePlayAfterAttachRef.current = wasPlaying;
		attachSource(currentUrl, resumeAt);
	}, [attachSource, currentUrl]);

	// --- Nếu lecture chưa có asset hoặc asset chưa sẵn sàng → placeholder ---
	const assetStatus = lecture.asset?.status;
	const isVideoReady = lecture.asset && assetStatus === "Success";

	if (!isVideoReady) {
		let icon: React.ReactNode;
		let title: string;
		let description: string;

		if (!lecture.asset) {
			icon = <AlertCircle className="h-10 w-10 text-slate-400" />;
			title = "Nội dung chưa được đăng tải";
			description = `Bài giảng "${lecture.title}" hiện chưa có video nội dung.`;
		} else if (assetStatus === "Processing") {
			icon = <AlertCircle className="h-10 w-10 text-blue-400" />;
			title = "Nội dung đang được xử lý";
			description = "Hệ thống đang xử lý video, vui lòng quay lại sau ít phút.";
		} else {
			// Failed
			icon = <AlertCircle className="h-10 w-10 text-red-400" />;
			title = "Xử lý nội dung thất bại";
			description = lecture.asset.errorReason
				? `Lỗi: ${lecture.asset.errorReason}`
				: "Không thể xử lý video này, vui lòng liên hệ hỗ trợ.";
		}

		return (
			<div className="w-full bg-black relative overflow-hidden rounded-xl shadow-2xl select-none">
				<div className="relative w-full aspect-video bg-black flex flex-col items-center justify-center gap-4">
					<div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10">
						{icon}
					</div>
					<div className="flex flex-col items-center gap-1 text-center px-6">
						<h3 className="text-lg font-semibold text-white">
							{title}
						</h3>
						<p className="text-sm text-slate-400 max-w-sm">
							{description}
						</p>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div
			ref={containerRef}
			className="w-full bg-black relative overflow-hidden rounded-xl shadow-2xl select-none"
			onMouseMove={handleMouseMove}
			onMouseLeave={() => playing && setShowControls(false)}
			onClick={() => {
				if (showSettings) {
					setShowSettings(false);
					setShowQuality(false);
				}
			}}
			style={{ cursor: showControls ? "default" : "none" }}
		>
			<div className="relative w-full aspect-video bg-black flex items-center justify-center">
				<video
					ref={videoRef}
					className="absolute inset-0 w-full h-full"
					src={currentUrl}
					playsInline
					preload="auto"
					controls={false}
					crossOrigin="anonymous"
					onClick={(e) => {
						e.stopPropagation();
						handlePlayPause();
					}}
					onDoubleClick={(e) => {
						e.stopPropagation();
						handleToggleFullscreen();
					}}
				/>

				{/* Error */}
				{error && (
					<div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-50 gap-3">
						<AlertCircle className="text-red-400" size={48} />
						<p className="text-white text-sm">{error}</p>
						<button
							onClick={(e) => {
								e.stopPropagation();
								retry();
							}}
							className="flex items-center gap-2 px-4 py-2 bg-primary rounded-lg text-white text-sm hover:opacity-80"
						>
							<RefreshCw size={14} /> Thử lại
						</button>
					</div>
				)}

				{/* Buffering */}
				{buffering && !error && (
					<div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
						<Loader2
							className="text-white animate-spin"
							size={44}
						/>
					</div>
				)}

				{/* Skip feedback */}
				{skipFeedback && (
					<div
						className={`absolute inset-y-0 ${
							skipFeedback === "forward" ? "right-0" : "left-0"
						} w-1/3 flex items-center ${
							skipFeedback === "forward"
								? "justify-end pr-10"
								: "justify-start pl-10"
						} z-30 pointer-events-none`}
					>
						<div className="flex flex-col items-center gap-1 opacity-90">
							{skipFeedback === "forward" ? (
								<RotateCw className="text-white" size={40} />
							) : (
								<RotateCcw className="text-white" size={40} />
							)}
							<span className="text-white text-xs font-semibold">
								{skipFeedback === "forward" ? "+10s" : "-10s"}
							</span>
						</div>
					</div>
				)}

				{/* Big play */}
				{!playing && !buffering && !error && (
					<div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
						<div className="flex items-center justify-center rounded-full size-20 bg-black/50 border-2 border-white/30 backdrop-blur-sm">
							<Play
								className="text-white fill-white ml-1"
								size={36}
							/>
						</div>
					</div>
				)}

				{/* Top gradient + title */}
				<div
					className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/70 to-transparent z-20 pointer-events-none flex items-start px-4 pt-3 transition-opacity duration-300"
					style={{ opacity: showControls ? 1 : 0 }}
				>
					<span className="text-white/90 text-sm font-medium truncate">
						{lecture.title}
					</span>
				</div>

				{/* Bottom gradient */}
				<div
					className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/95 via-black/50 to-transparent z-20 pointer-events-none transition-opacity duration-300"
					style={{ opacity: showControls ? 1 : 0 }}
				/>

				{/* CONTROLS */}
				<div
					className="absolute inset-x-0 bottom-0 px-4 pt-2 pb-3 z-30 flex flex-col gap-2 transition-all duration-300"
					style={{
						opacity: showControls ? 1 : 0,
						transform: showControls
							? "translateY(0)"
							: "translateY(8px)",
						pointerEvents: showControls ? "auto" : "none",
					}}
					onClick={(e) => e.stopPropagation()}
				>
					{/* Progress bar */}
					<div
						ref={progressRef}
						className="group/bar relative h-1 w-full cursor-pointer rounded-full bg-white/20 hover:h-2 transition-all duration-150"
						onPointerDown={handleProgressPointerDown}
						onPointerMove={handleProgressPointerMove}
						onPointerUp={handleProgressPointerUp}
						onPointerLeave={handleProgressPointerLeave}
					>
						{/* Buffered */}
						<div
							className="absolute h-full rounded-full bg-white/30 pointer-events-none"
							style={{ width: `${buffered * 100}%` }}
						/>
						{/* Played */}
						<div
							className="absolute h-full rounded-full bg-primary pointer-events-none"
							style={{ width: `${played * 100}%` }}
						/>
						{/* Thumb (fix lệch) */}
						<div
							className="absolute size-3.5 scale-0 group-hover/bar:scale-100 bg-white rounded-full shadow z-10 transition-transform pointer-events-none"
							style={{
								left: `${clamp(played * 100, 0, 100)}%`,
								top: "50%",
								transform: "translate(-50%, -50%)",
							}}
						/>
						{/* Hover tooltip */}
						{hoverTime !== null && (
							<div
								className="absolute -top-8 px-2 py-0.5 bg-black/80 text-white text-xs rounded-md pointer-events-none -translate-x-1/2 whitespace-nowrap"
								style={{ left: hoverX }}
							>
								{formatTime(hoverTime)}
							</div>
						)}
					</div>

					{/* Controls row */}
					<div className="flex items-center justify-between text-white">
						{/* Left */}
						<div className="flex items-center gap-1">
							<button
								onClick={() => seekRelative(-10)}
								title="Tua lùi 10s (←)"
								className="hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10"
							>
								<RotateCcw size={18} />
							</button>

							<button
								onClick={handlePlayPause}
								title={
									playing
										? "Tạm dừng (Space)"
										: "Phát (Space)"
								}
								className="hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10"
							>
								{playing ? (
									<Pause size={22} />
								) : (
									<Play size={22} className="fill-current" />
								)}
							</button>

							<button
								onClick={() => seekRelative(10)}
								title="Tua tới 10s (→)"
								className="hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10"
							>
								<RotateCw size={18} />
							</button>

							{/* Volume */}
							<div
								className="relative flex items-center"
								onMouseEnter={() => setShowVolume(true)}
								onMouseLeave={() => setShowVolume(false)}
							>
								<button
									onClick={handleToggleMute}
									title="Tắt/Bật tiếng (M)"
									className="hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10"
								>
									<VolumeIcon size={20} />
								</button>

								<div
									className={`overflow-hidden transition-all duration-200 ${
										showVolume
											? "w-20 opacity-100"
											: "w-0 opacity-0"
									}`}
								>
									<div
										className="h-1 bg-white/30 rounded-full mx-1 cursor-pointer relative"
										onPointerDown={(e) => {
											const rect = (
												e.currentTarget as HTMLDivElement
											).getBoundingClientRect();
											const pct = clamp01(
												(e.clientX - rect.left) /
													rect.width,
											);
											setVolumeSafe(pct);
										}}
									>
										<div
											className="absolute h-full bg-white rounded-full pointer-events-none"
											style={{
												width: `${(muted ? 0 : volume) * 100}%`,
											}}
										/>
									</div>
								</div>
							</div>

							{/* Time + countdown */}
							<div className="text-[12px] font-mono ml-1 text-white/80 tabular-nums flex items-center gap-2">
								<span>
									{formatTime(seeking ? played * duration : currentTime)}
									<span className="text-white/40 mx-1">
										/
									</span>
									{formatTime(duration)}
								</span>
								<span className="text-white/50">
									-
									{formatTime(
										Math.max(0, duration - (seeking ? played * duration : currentTime)),
									)}
								</span>
							</div>
						</div>

						{/* Right */}
						<div className="flex items-center gap-1 relative">
							{/* PiP */}
							<button
								onClick={handleTogglePiP}
								title="Picture in Picture (P)"
								className={`hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10 ${
									isPiP ? "text-primary" : ""
								}`}
							>
								<PictureInPicture2 size={18} />
							</button>

							{/* Settings */}
							<div className="relative">
								<button
									onClick={(e) => {
										e.stopPropagation();
										setShowSettings((s) => !s);
										setShowQuality(false);
									}}
									title="Cài đặt"
									className={`hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10 ${
										showSettings ? "text-primary" : ""
									}`}
								>
									<Settings
										size={18}
										className={`transition-transform duration-300 ${showSettings ? "rotate-45" : ""}`}
									/>
								</button>

								{/* Settings menu */}
								{showSettings && !showQuality && (
									<div
										className="absolute bottom-10 right-0 bg-black/90 backdrop-blur-sm border border-white/10 rounded-xl shadow-2xl w-52 overflow-hidden z-50"
										onClick={(e) => e.stopPropagation()}
									>
										<button
											className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/10 transition-colors text-sm"
											onClick={() => setShowQuality(true)}
										>
											<span className="text-white/60">
												Chất lượng
											</span>
											<div className="flex items-center gap-1 text-white">
												<span>{selectedQuality}</span>
												<ChevronRight size={14} />
											</div>
										</button>

										<div className="h-px bg-white/10 mx-3" />

										<div className="px-4 py-2.5">
											<p className="text-white/60 text-xs mb-2">
												Tốc độ phát
											</p>
											<div className="flex flex-wrap gap-1.5">
												{[
													0.5, 0.75, 1, 1.25, 1.5, 2,
												].map((r) => (
													<button
														key={r}
														onClick={() => {
															setPlaybackRate(r);
															const v =
																videoRef.current;
															if (v)
																v.playbackRate =
																	r;
															setShowSettings(
																false,
															);
														}}
														className={`px-2 py-1 rounded-md text-xs transition-colors ${
															playbackRate === r
																? "bg-primary text-white"
																: "bg-white/10 text-white hover:bg-white/20"
														}`}
													>
														{r}x
													</button>
												))}
											</div>
										</div>
									</div>
								)}

								{/* Quality submenu */}
								{showSettings && showQuality && (
									<div
										className="absolute bottom-10 right-0 bg-black/90 backdrop-blur-sm border border-white/10 rounded-xl shadow-2xl w-44 overflow-hidden z-50"
										onClick={(e) => e.stopPropagation()}
									>
										<button
											className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-white/10 transition-colors text-sm text-white/60"
											onClick={() =>
												setShowQuality(false)
											}
										>
											<ArrowLeft size={14} /> Chất lượng
										</button>

										<div className="h-px bg-white/10 mx-3" />

										{[
											{ label: "Auto", path: "" },
											...manifestQualities,
										].map((q) => (
											<button
												key={q.label}
												className={`w-full flex items-center justify-between px-4 py-2 hover:bg-white/10 text-sm transition-colors ${
													selectedQuality === q.label
														? "text-primary"
														: "text-white"
												}`}
												onClick={() => {
													handleQualityChange(
														q.label,
														q.path,
													);
												}}
											>
												<span>{q.label}</span>
												{selectedQuality === q.label && (
													<Check size={14} />
												)}
											</button>
										))}
									</div>
								)}
							</div>

							{/* Fullscreen */}
							<button
								onClick={handleToggleFullscreen}
								title={
									isFullscreen
										? "Thoát toàn màn hình (F)"
										: "Toàn màn hình (F)"
								}
								className="hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-white/10"
							>
								{isFullscreen ? (
									<Minimize size={18} />
								) : (
									<Maximize size={18} />
								)}
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CourseVideo;
