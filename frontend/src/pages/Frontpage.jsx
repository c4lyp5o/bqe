// bqe — start page: create a facility, or open one with its code.
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Brand, Shell } from "../ez/Shell";
import { toast } from "../ez/toast";
import { btn, cx, inputCls, labelCls, Panel } from "../ez/ui";
import { api } from "../lib/api";

export default function Frontpage() {
	const nav = useNavigate();
	const [name, setName] = useState("");
	const [code, setCode] = useState("");
	const [loading, setLoading] = useState(false);

	const handleCreate = async (e) => {
		e.preventDefault();
		if (!name.trim()) return;
		setLoading(true);
		try {
			const fac = await api.createFacility(name.trim());
			nav(`/admin/${fac.adminCode}`);
		} catch (err) {
			toast.error(err.message);
		}
		setLoading(false);
	};

	const handleOpen = async (e) => {
		e.preventDefault();
		const wanted = code.trim().toUpperCase();
		if (!wanted) return;
		setLoading(true);
		try {
			const fac = await api.getFacility(wanted);
			nav(wanted === fac.adminCode ? `/admin/${wanted}` : `/tv/${fac.tvCode}`);
		} catch {
			toast.error("Facility not found. Check your code.");
		}
		setLoading(false);
	};

	return (
		<Shell
			brand={<Brand name="bqe" scope="Best QMS Ever" />}
			title="Start a queue"
			sub="No accounts, nothing to install."
			width="max-w-4xl"
		>
			<div className="grid gap-4 md:grid-cols-2">
				<Panel title="New queue">
					<form onSubmit={handleCreate}>
						<label htmlFor="name" className={labelCls}>
							Facility name
						</label>
						<input
							id="name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							className={inputCls}
							placeholder="Main Street Clinic"
							disabled={loading}
						/>
						<p className="mt-2 text-[12px] text-mute">
							You get an admin code for staff and a TV code for the waiting room display.
						</p>
						<button
							type="submit"
							disabled={loading || !name.trim()}
							className={cx(btn.base, btn.primary, "mt-4 w-full")}
						>
							Create facility
							<ArrowRight className="size-4" />
						</button>
					</form>
				</Panel>

				<Panel title="Open with a code">
					<form onSubmit={handleOpen}>
						<label htmlFor="code" className={labelCls}>
							Admin or TV code
						</label>
						<input
							id="code"
							value={code}
							onChange={(e) => setCode(e.target.value.toUpperCase())}
							maxLength={5}
							className={cx(inputCls, "font-code uppercase tracking-[0.3em]")}
							autoComplete="off"
							disabled={loading}
						/>
						<p className="mt-2 text-[12px] text-mute">
							The admin code opens the dashboard. The TV code opens the display.
						</p>
						<button
							type="submit"
							disabled={loading || code.trim().length < 5}
							className={cx(btn.base, btn.ghost, "mt-4 w-full")}
						>
							Open
							<ArrowRight className="size-4" />
						</button>
					</form>
				</Panel>
			</div>
		</Shell>
	);
}
