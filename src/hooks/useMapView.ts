import {
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type RefObject,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";

import {
	getDistance,
	getFittedView,
	getZoomBounds,
	panView,
	pinchView,
	type TFramePoint,
	type TFrameSize,
	type TMapView,
	type TZoomBounds,
	zoomAround,
} from "@/utils/map";

// A tap on + or -, or a double click
const ZOOM_STEP = 2;

// Moved further than this, a press drags the map instead of tapping it
const DRAG_THRESHOLD_PX = 5;

// A press of an arrow key
const PAN_STEP_PX = 80;

type TMapViewControls = {
	// On the viewport, which the fingers, the mouse and the keys move
	viewportProps: {
		ref: RefObject<HTMLDivElement>;
		onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
		onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
		onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
		onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
		onClick: () => void;
		onDoubleClick: (event: MouseEvent<HTMLDivElement>) => void;
		onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
	};
	zoomBounds: TZoomBounds;
	zoomIn: () => void;
	zoomOut: () => void;
};

function toFramePoint(
	element: HTMLElement,
	{ clientX, clientY }: { clientX: number; clientY: number }
): TFramePoint {
	const { left, top } = element.getBoundingClientRect();

	return { x: clientX - left, y: clientY - top };
}

// The part of the world the map's frame shows, moved by the fingers, the mouse, the wheel and the keys
export const useMapView = ({
	animationMs,
	onDismiss,
}: {
	// How long the map takes to get there, after a tap or a key, as its styles animate it
	animationMs: number;
	// A tap on the map away from the circuits, or Escape: the card goes away
	onDismiss: () => void;
}): TMapViewControls => {
	const viewportRef = useRef<HTMLDivElement>(null);
	const sizeRef = useRef<TFrameSize>({ width: 0, height: 0 });
	const viewRef = useRef<TMapView>({ scale: 1, x: 0, y: 0 });
	const animationRef = useRef<ReturnType<typeof setTimeout>>();
	// The fingers or the mouse pressing the map, where they are now
	const pointersRef = useRef(new Map<number, TFramePoint>());
	// Where the fingers started from, and the view then
	const gestureRef = useRef<{
		view: TMapView;
		points: TFramePoint[];
		isDragging: boolean;
	} | null>(null);
	// A drag ends with a click, which is not a tap on the map
	const wasDraggedRef = useRef(false);
	const [zoomBounds, setZoomBounds] = useState<TZoomBounds>({
		isFarthest: true,
		isClosest: false,
	});

	// Set on the viewport itself rather than rendered: a drag moves the map at every frame without React
	const showView = useCallback(
		(view: TMapView, isAnimated = false): void => {
			const viewport = viewportRef.current;

			if (!viewport) return;

			const bounds = getZoomBounds(view, sizeRef.current);

			viewRef.current = view;
			viewport.style.setProperty("--map-scale", String(view.scale));
			viewport.style.setProperty("--map-x", String(view.x));
			viewport.style.setProperty("--map-y", String(view.y));
			// Zoomed in, a swipe moves the map; at the farthest, it scrolls the page
			viewport.dataset.zoomed = String(!bounds.isFarthest);

			clearTimeout(animationRef.current);
			viewport.dataset.animated = String(isAnimated);

			if (isAnimated) {
				animationRef.current = setTimeout(() => {
					viewport.dataset.animated = "false";
				}, animationMs);
			}

			setZoomBounds((current) =>
				current.isFarthest === bounds.isFarthest &&
				current.isClosest === bounds.isClosest
					? current
					: bounds
			);
		},
		[animationMs]
	);

	// A new frame size, such as a phone turned, shows the whole world again
	useEffect(() => {
		const viewport = viewportRef.current;

		if (!viewport) return;

		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;

			sizeRef.current = { width, height };
			showView(getFittedView(sizeRef.current));
		});

		observer.observe(viewport);

		return () => {
			observer.disconnect();
			clearTimeout(animationRef.current);
		};
	}, [showView]);

	// Listened to outside of React, which cannot keep the page from scrolling
	useEffect(() => {
		const viewport = viewportRef.current;

		if (!viewport) return;

		// An arrow function keeps the viewport known here, found above
		const handleWheel = (event: WheelEvent): void => {
			const view = viewRef.current;
			const size = sizeRef.current;
			const { isFarthest, isClosest } = getZoomBounds(view, size);
			const delta =
				event.deltaMode === WheelEvent.DOM_DELTA_LINE
					? event.deltaY * 16
					: event.deltaY;
			// A trackpad pinch comes as a wheel with Ctrl, in smaller steps
			const factor = Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.002));
			const isAtBound =
				(factor < 1 && isFarthest) || (factor > 1 && isClosest);

			// Past the zoom's bounds, the wheel scrolls the page again; a pinch never zooms the page instead
			if (isAtBound && !event.ctrlKey) return;

			event.preventDefault();
			showView(
				zoomAround(view, factor, toFramePoint(viewport, event), size)
			);
		};

		viewport.addEventListener("wheel", handleWheel, { passive: false });

		return () => viewport.removeEventListener("wheel", handleWheel);
	}, [showView]);

	// From the fingers pressing now: a single one drags, two pinch
	function startGesture(): void {
		gestureRef.current = {
			view: viewRef.current,
			points: [...pointersRef.current.values()],
			isDragging: gestureRef.current?.isDragging ?? false,
		};
	}

	function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
		if (event.pointerType === "mouse" && event.button !== 0) return;

		if (!pointersRef.current.size) {
			wasDraggedRef.current = false;
		}

		pointersRef.current.set(
			event.pointerId,
			toFramePoint(event.currentTarget, event)
		);
		startGesture();
	}

	function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
		const viewport = event.currentTarget;
		const gesture = gestureRef.current;

		if (!gesture || !pointersRef.current.has(event.pointerId)) return;

		pointersRef.current.set(event.pointerId, toFramePoint(viewport, event));

		const [first, second] = [...pointersRef.current.values()];
		const [firstStart, secondStart] = gesture.points;

		if (!gesture.isDragging) {
			if (!second && getDistance(first, firstStart) < DRAG_THRESHOLD_PX) {
				return;
			}

			// Captured once it drags only: a tap still reaches the circuit under it
			gesture.isDragging = true;
			pointersRef.current.forEach((_, pointerId) =>
				viewport.setPointerCapture(pointerId)
			);
			viewport.dataset.dragging = "true";
		}

		const { view } = gesture;
		const size = sizeRef.current;

		if (!second || !secondStart) {
			showView(
				panView(
					view,
					first.x - firstStart.x,
					first.y - firstStart.y,
					size
				)
			);
			return;
		}

		showView(
			pinchView(view, [firstStart, secondStart], [first, second], size)
		);
	}

	function handlePointerEnd(event: PointerEvent<HTMLDivElement>): void {
		if (!pointersRef.current.delete(event.pointerId)) return;

		// A finger lifted from a pinch: the other one drags on from where it is
		if (pointersRef.current.size) {
			startGesture();
			return;
		}

		if (gestureRef.current?.isDragging) {
			wasDraggedRef.current = true;
			event.currentTarget.dataset.dragging = "false";
		}

		gestureRef.current = null;
	}

	function handleClick(): void {
		if (wasDraggedRef.current) {
			wasDraggedRef.current = false;
			return;
		}

		onDismiss();
	}

	function handleDoubleClick(event: MouseEvent<HTMLDivElement>): void {
		showView(
			zoomAround(
				viewRef.current,
				ZOOM_STEP,
				toFramePoint(event.currentTarget, event),
				sizeRef.current
			),
			true
		);
	}

	function zoomFromCentre(factor: number): void {
		const size = sizeRef.current;

		showView(
			zoomAround(
				viewRef.current,
				factor,
				{ x: size.width / 2, y: size.height / 2 },
				size
			),
			true
		);
	}

	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [PAN_STEP_PX, 0],
			ArrowRight: [-PAN_STEP_PX, 0],
			ArrowUp: [0, PAN_STEP_PX],
			ArrowDown: [0, -PAN_STEP_PX],
		};

		if (event.key === "+" || event.key === "=") {
			zoomFromCentre(ZOOM_STEP);
		} else if (event.key === "-") {
			zoomFromCentre(1 / ZOOM_STEP);
		} else if (event.key === "Escape") {
			onDismiss();
		} else if (moves[event.key]) {
			const [dx, dy] = moves[event.key];

			showView(panView(viewRef.current, dx, dy, sizeRef.current), true);
		} else {
			return;
		}

		event.preventDefault();
	}

	return {
		viewportProps: {
			ref: viewportRef,
			onPointerDown: handlePointerDown,
			onPointerMove: handlePointerMove,
			onPointerUp: handlePointerEnd,
			onPointerCancel: handlePointerEnd,
			onClick: handleClick,
			onDoubleClick: handleDoubleClick,
			onKeyDown: handleKeyDown,
		},
		zoomBounds,
		zoomIn: () => zoomFromCentre(ZOOM_STEP),
		zoomOut: () => zoomFromCentre(1 / ZOOM_STEP),
	};
};
