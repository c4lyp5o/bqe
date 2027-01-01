// bqe — staff dashboard: rename the facility, call, recall and check in tickets.
import { BellRing, Check, LogOut, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CloseSessionModal from "../components/CloseSessionModal";
import { Brand, Shell } from "../ez/Shell";
import { toast } from "../ez/toast";
import { btn, Chip, cx, EmptyState, inputCls, Loading, labelCls, Panel, Stat } from "../ez/ui";
import { api } from "../lib/api";
import { useSocket } from "../lib/socket";

const STATUS = {
	waiting: { label: "Waiting", tone: "neutral" },
	called: { label: "Called", tone: "warn" },
	no_show: { label: "No show", tone: "bad" },
	arrived: { label: "Arrived", tone: "ok" },
};

const brand = <Brand name="bqe" scope="Admin" />;
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/** Keyed by the saved values, so a ticket event never resets what is being typed. */
function Details({ code, name, displayText }) {
	const [facName, setFacName] = useState(name);
	const [text, setText] = useState(displayText);
	const [saving, setSaving] = useState(false);

	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			await api.updateFacility(code, { name: facName, displayText: text });
			toast.success("Saved");
		} catch (err) {
			toast.error(err.message);
		}
		setSaving(false);
	};

	return (
		<Panel title="Display">
			<form onSubmit={handleSave} className="grid gap-4 md:grid-cols-2">
				<div>
					<label htmlFor="fac-name" className={labelCls}>
						Facility name
					</label>
					<input
						id="fac-name"
						value={facName}
						onChange={(e) => setFacName(e.target.value)}
						className={inputCls}
					/>
				</div>
				<div>
					<label htmlFor="fac-text" className={labelCls}>
						Text on the TV (optional)
					</label>
					<input
						id="fac-text"
						value={text}
						onChange={(e) => setText(e.target.value)}
						className={inputCls}
					/>
				</div>
				<div>
					<button type="submit" disabled={saving} className={cx(btn.base, btn.ghost)}>
						{saving ? "Saving…" : "Save changes"}
					</button>
				</div>
			</form>
		</Panel>
	);
}

export default function AdminDashboard() {
	const { code } = useParams();
	const nav = useNavigate();
	const { state, error } = useSocket(code);
	const [closing, setClosing] = useState(false);

	// Closing the tab by accident loses the session; only the browser's own
	// dialog may be shown there.
	useEffect(() => {
		const warn = (e) => {
			e.preventDefault();
			e.returnValue = "";
		};
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, []);

	const act = async (ticketId, action) => {
		try {
			await api[action](code, ticketId);
		} catch (err) {
			toast.error(err.message);
		}
	};

	if (!state) {
		return (
			<Shell brand={brand} title="Dashboard">
				{error ? <EmptyState title={error} hint="Check the admin code." /> : <Loading label="Loading facility…" />}
			</Shell>
		);
	}

	return (
		<Shell
			brand={brand}
			title={state.name}
			width="max-w-5xl"
			aside={
				<>
					<Chip>
						Admin <code className="tracking-[0.1em] text-ink">{state.adminCode}</code>
					</Chip>
					<Chip>
						TV <code className="tracking-[0.1em] text-ink">{state.tvCode}</code>
					</Chip>
					<button type="button" className={cx(btn.sm, btn.danger)} onClick={() => setClosing(true)}>
						<LogOut className="size-3.5" />
						Close session
					</button>
				</>
			}
		>
			<div className="space-y-4">
				<Panel bodyClass="grid grid-cols-3 gap-4">
					<Stat lead label="Now serving" value={state.nowServing?.label} />
					<Stat label="Waiting" value={state.waitingCount} />
					<Stat label="Served" value={state.servedCount} />
				</Panel>

				<Panel title="Queue">
					{state.tickets.length === 0 ? (
						<EmptyState
							title="No tickets yet."
							hint="Open the TV code on a screen. People scan the QR code there to join."
						/>
					) : (
						<ul className="divide-y divide-line">
							{state.tickets.map((t) => (
								<li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
									<span className="font-mono text-xl font-semibold">{t.label}</span>
									<Chip tone={STATUS[t.status]?.tone}>{STATUS[t.status]?.label ?? t.status}</Chip>
									<span className="hidden text-[12px] text-mute md:inline">
										{t.calledAt && `called ${clock(t.calledAt)}`}
										{t.calledAt && t.arrivedAt && " · "}
										{t.arrivedAt && `arrived ${clock(t.arrivedAt)}`}
									</span>
									<div className="ml-auto flex gap-2">
										{t.status === "waiting" && (
											<button
												type="button"
												className={cx(btn.base, btn.ghost)}
												onClick={() => act(t.id, "call")}
											>
												<BellRing className="size-4" />
												Call
											</button>
										)}
										{(t.status === "called" || t.status === "no_show") && (
											<>
												<button
													type="button"
													className={cx(btn.base, btn.ghost)}
													onClick={() => act(t.id, "recall")}
												>
													<RotateCcw className="size-4" />
													Recall
												</button>
												<button
													type="button"
													className={cx(btn.base, btn.primary)}
													onClick={() => act(t.id, "arrived")}
												>
													<Check className="size-4" />
													Arrived
												</button>
											</>
										)}
									</div>
								</li>
							))}
						</ul>
					)}
				</Panel>

				<Details
					key={`${state.name}\n${state.displayText}`}
					code={code}
					name={state.name}
					displayText={state.displayText || ""}
				/>
			</div>

			<CloseSessionModal
				open={closing}
				adminCode={state.adminCode}
				onCancel={() => setClosing(false)}
				onConfirm={() => nav("/")}
			/>
		</Shell>
	);
}
