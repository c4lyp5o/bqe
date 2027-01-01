// bqe — where the QR code on the TV leads: get a ticket.
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Centered } from "../components/Centered";
import { btn, cx, inputCls, labelCls, panelPad } from "../ez/ui";
import { api } from "../lib/api";

export default function JoinPage() {
	const [params] = useSearchParams();
	const code = params.get("code");
	const nonce = params.get("nonce");
	const nav = useNavigate();
	const [phone, setPhone] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleJoin = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");
		try {
			const data = await api.join(code, { phone: phone.trim() || undefined, nonce });
			nav(`/ticket/${data.ticket.id}`);
		} catch (err) {
			setError(err.message);
		}
		setLoading(false);
	};

	if (!code) {
		return (
			<Centered>
				<div className={cx(panelPad, "w-full max-w-sm text-center")}>
					<h1 className="text-[15px] font-semibold">This QR code is not complete</h1>
					<p className="mt-1 text-[13px] text-mute">Scan the code on the display again.</p>
					<Link to="/" className={cx(btn.base, btn.ghost, "mt-4")}>
						Back to start
					</Link>
				</div>
			</Centered>
		);
	}

	return (
		<Centered>
			<form onSubmit={handleJoin} className={cx(panelPad, "w-full max-w-sm")}>
				<h1 className="text-[15px] font-semibold">Join the queue</h1>
				<label htmlFor="phone" className={cx(labelCls, "mt-4")}>
					Phone number (optional)
				</label>
				<input
					id="phone"
					type="tel"
					autoComplete="tel"
					value={phone}
					onChange={(e) => setPhone(e.target.value)}
					className={cx(inputCls, "text-[16px]")}
					disabled={loading}
				/>
				<p className="mt-2 text-[12px] text-mute">Stored hashed, never as the number itself.</p>
				<button
					type="submit"
					disabled={loading}
					className={cx(btn.base, btn.primary, "mt-4 w-full")}
				>
					{loading ? "Getting your ticket…" : "Get a ticket"}
				</button>
				{error && (
					<p role="alert" className="mt-3 text-[13px] text-bad">
						{error}
					</p>
				)}
			</form>
		</Centered>
	);
}
