// The one-card screens a customer sees: the brand, then the card.
import { Brand } from "../ez/Shell";

export function Centered({ children }) {
	return (
		<div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-10">
			<Brand name="bqe" scope="Best QMS Ever" />
			{children}
		</div>
	);
}
