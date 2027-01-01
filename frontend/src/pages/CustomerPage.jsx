// bqe — a customer's ticket, on their phone. Polls every 5 seconds.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Centered } from "../components/Centered";
import { TicketLabels } from "../components/TicketLabels";
import { btn, Chip, cx, Loading, panelPad } from "../ez/ui";
import { api } from "../lib/api";

function position(info) {
	if (info.status === "called") return { tone: "warn", text: "It's your turn" };
	if (info.status === "no_show") return { tone: "bad", text: "You were called. Ask the staff" };
	if (info.status === "arrived") return { tone: "ok", text: "Checked in" };
	if (info.waitingAhead > 0) return { tone: "neutral", text: `${info.waitingAhead} ahead of you` };
	return { tone: "accent", text: "You're up next" };
}

export default function CustomerPage() {
	const { id } = useParams();
	const [info, setInfo] = useState(null);

	useEffect(() => {
		const load = async () => {
			try {
				setInfo(await api.ticket(id));
			} catch (err) {
				setInfo({ error: err.message });
			}
		};
		load();
		const timer = setInterval(load, 5000);
		return () => clearInterval(timer);
	}, [id]);

	if (!info) {
		return (
			<Centered>
				<Loading label="Loading your ticket…" />
			</Centered>
		);
	}

	if (info.error) {
		return (
			<Centered>
				<div className={cx(panelPad, "w-full max-w-sm text-center")}>
					<h1 className="text-[15px] font-semibold">Ticket not available</h1>
					<p className="mt-1 text-[13px] text-mute">{info.error}</p>
					<Link to="/" className={cx(btn.base, btn.ghost, "mt-4")}>
						Back to start
					</Link>
				</div>
			</Centered>
		);
	}

	const { tone, text } = position(info);
	return (
		<Centered>
			<div className="text-center">
				<h1 className="text-[15px] font-semibold">{info.facility.name}</h1>
				{info.facility.displayText && (
					<p className="mt-1 text-[13px] text-mute">{info.facility.displayText}</p>
				)}
			</div>
			<div className={cx(panelPad, "w-full max-w-sm text-center")}>
				<p className="text-[13px] text-mute">Your number</p>
				<p className="my-4 font-mono text-7xl font-semibold tracking-tight text-accent">{info.label}</p>
				<Chip tone={tone} className="text-[14px]">
					{text}
				</Chip>
			</div>
			<div className="text-center">
				<p className="mb-3 text-[12px] text-mute">Recently called</p>
				<div className="flex justify-center gap-3">
					<TicketLabels tickets={info.lastCalled} />
				</div>
			</div>
		</Centered>
	);
}
