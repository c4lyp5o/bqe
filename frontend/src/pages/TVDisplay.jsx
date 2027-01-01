// bqe — waiting room display: the number being served, large enough to read
// across a room, and a QR code that changes every 30 seconds.
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { TicketLabels } from "../components/TicketLabels";
import { Mark } from "../ez/Shell";
import { Chip, EmptyState, Loading } from "../ez/ui";
import { api } from "../lib/api";
import { useSocket } from "../lib/socket";

const QR_INTERVAL = 30000;

export default function TVDisplay() {
	const { code } = useParams();
	const { state, error } = useSocket(code);
	const [qrUrl, setQrUrl] = useState("");

	useEffect(() => {
		if (!code) return;
		const refresh = async () => {
			try {
				const { nonce } = await api.qrNonce(code);
				setQrUrl(`${window.location.origin}/join?code=${code}&nonce=${nonce}`);
			} catch {
				// Offline or a wrong code: never leave an expired QR on the screen.
				setQrUrl("");
			}
		};
		refresh();
		const timer = setInterval(refresh, QR_INTERVAL);
		return () => clearInterval(timer);
	}, [code]);

	if (!state) {
		return (
			<div className="flex min-h-dvh items-center justify-center px-6">
				{error ? <EmptyState title={error} hint="Check the TV code." /> : <Loading label="Loading display…" />}
			</div>
		);
	}

	return (
		<div className="flex min-h-dvh flex-col px-6 py-6 md:px-12 md:py-10">
			<header className="flex items-start gap-4">
				<div className="min-w-0">
					<h1 className="text-3xl font-semibold tracking-[-0.01em] md:text-4xl">{state.name}</h1>
					{state.displayText && <p className="mt-1 text-lg text-dim">{state.displayText}</p>}
				</div>
				<div className="ml-auto flex flex-none items-center gap-2.5 text-[15px] font-semibold">
					<Mark />
					bqe
				</div>
			</header>

			<main className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1fr_auto]">
				<div className="text-center lg:text-left">
					<p className="text-xl text-mute">Now serving</p>
					<p
						key={state.nowServing?.label ?? "none"}
						className="mt-2 animate-fade-up font-mono text-[7rem] leading-none font-semibold tracking-tight text-accent md:text-[11rem] xl:text-[15rem]"
					>
						{state.nowServing?.label ?? <span className="text-mute">–</span>}
					</p>
					<div className="mt-6 flex justify-center gap-2 lg:justify-start">
						<Chip className="text-[14px]">{state.waitingCount} waiting</Chip>
						<Chip className="text-[14px]">{state.servedCount} served</Chip>
					</div>
				</div>

				<div className="text-center">
					{/* White in both themes: phone cameras need the contrast. */}
					<div className="inline-block rounded-lg bg-white p-5">
						{qrUrl ? (
							<QRCodeSVG value={qrUrl} size={220} level="H" />
						) : (
							<div className="size-[220px]" />
						)}
					</div>
					<p className="mt-3 text-[15px] text-dim">Scan to join the queue</p>
				</div>
			</main>

			<footer className="flex flex-wrap items-center justify-center gap-4 border-t border-line pt-6">
				<span className="text-[15px] text-mute">Recently called</span>
				<TicketLabels tickets={state.lastCalled} large />
			</footer>
		</div>
	);
}
