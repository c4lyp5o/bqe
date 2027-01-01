// The last few numbers called. Arrived is the accent, still waiting is amber.
import { cx } from "../ez/lib";

export function TicketLabels({ tickets, large }) {
	if (tickets.length === 0) return <span className="text-mute">–</span>;
	return tickets.map((t) => (
		<span
			key={t.label}
			className={cx(
				"rounded-lg border font-mono font-semibold",
				large ? "px-5 py-2 text-2xl" : "px-4 py-2 text-xl",
				t.status === "arrived"
					? "border-line bg-accent-dim text-accent"
					: "border-line bg-warn-dim text-warn",
			)}
		>
			{t.label}
		</span>
	));
}
