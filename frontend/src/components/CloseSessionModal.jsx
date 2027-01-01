// Leaving the dashboard: there are no accounts, so the admin code is the only
// way back in. Show it once more before going.
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { btn, cx, Modal } from "../ez/ui";

export default function CloseSessionModal({ open, adminCode, onCancel, onConfirm }) {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(adminCode);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			setCopied(false);
		}
	};

	return (
		<Modal
			open={open}
			onClose={onCancel}
			title="Close this session?"
			subtitle="The queue keeps running. You need the admin code to come back."
			footer={
				<>
					<button type="button" className={cx(btn.base, btn.ghost)} onClick={onCancel}>
						Cancel
					</button>
					<button type="button" className={cx(btn.base, btn.danger)} onClick={onConfirm}>
						Close session
					</button>
				</>
			}
		>
			<p className="text-[12px] text-mute">Admin code</p>
			<div className="mt-1 flex items-center gap-3">
				<code className="text-2xl font-semibold tracking-[0.15em]">{adminCode}</code>
				<button type="button" className={cx(btn.sm, btn.ghost)} onClick={handleCopy}>
					{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
					{copied ? "Copied" : "Copy"}
				</button>
			</div>
			<p className="mt-3 text-[13px] text-dim">Save it somewhere safe. It is not shown anywhere else once you leave.</p>
		</Modal>
	);
}
