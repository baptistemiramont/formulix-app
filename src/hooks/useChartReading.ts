import {
	type KeyboardEvent,
	type PointerEvent,
	type RefObject,
	useEffect,
	useRef,
	useState,
} from "react";

import { clampReading, moveReading } from "@/utils/chart";

type TChartReading<T extends HTMLElement> = {
	// The season read, or the round by its index, null while none is
	reading: number | null;
	// On the chart's group, which takes the focus and the keys
	groupProps: {
		ref: RefObject<T>;
		onKeyDown: (event: KeyboardEvent<T>) => void;
		onFocus: () => void;
		onBlur: () => void;
	};
	// On the plot, which reads under the pointer
	plotProps: {
		onPointerMove: (event: PointerEvent<SVGSVGElement>) => void;
		onPointerDown: (event: PointerEvent<SVGSVGElement>) => void;
		onPointerLeave: (event: PointerEvent<SVGSVGElement>) => void;
		onPointerCancel: () => void;
	};
};

// What a chart reads, from first to last, by mouse, finger or keys
export const useChartReading = <T extends HTMLElement>(
	first: number,
	last: number,
	// What lies under the pointer, from its distance to the plot's left edge
	toReading: (x: number) => number
): TChartReading<T> => {
	const ref = useRef<T>(null);
	const [reading, setReading] = useState<number | null>(null);
	const isReading = reading !== null;

	// A reading by touch stays once the finger lifts, until a tap elsewhere on the page
	useEffect(() => {
		if (!isReading) return;

		const closeOnTapElsewhere = (event: Event): void => {
			if (!ref.current?.contains(event.target as Node)) {
				setReading(null);
			}
		};

		document.addEventListener("pointerdown", closeOnTapElsewhere);

		return () =>
			document.removeEventListener("pointerdown", closeOnTapElsewhere);
	}, [isReading]);

	const readUnderPointer = (event: PointerEvent<SVGSVGElement>): void => {
		const { left } = event.currentTarget.getBoundingClientRect();

		setReading(clampReading(toReading(event.clientX - left), first, last));
	};

	return {
		reading,
		groupProps: {
			ref,
			onKeyDown: (event) => {
				const next = moveReading(event.key, reading, first, last);

				if (next === undefined) return;

				event.preventDefault();
				setReading(next);
			},
			onFocus: () => setReading((current) => current ?? last),
			onBlur: () => setReading(null),
		},
		plotProps: {
			onPointerMove: readUnderPointer,
			onPointerDown: readUnderPointer,
			// A lifted finger leaves the chart too: only the mouse closes the reading by leaving
			onPointerLeave: (event) => {
				if (event.pointerType !== "touch") {
					setReading(null);
				}
			},
			// The page took the finger to scroll: nothing was read
			onPointerCancel: () => setReading(null),
		},
	};
};
