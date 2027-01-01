// bqe — live queue state over socket.io, on the same origin as the API.
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export function useSocket(code) {
	const [state, setState] = useState(null);
	const [error, setError] = useState("");

	useEffect(() => {
		if (!code) return;
		const socket = io({ transports: ["websocket", "polling"] });
		socket.on("connect", () => socket.emit("join:facility", { code }));
		socket.on("state", (next) => {
			setError("");
			setState(next);
		});
		socket.on("error", (msg) => setError(String(msg)));
		return () => socket.close();
	}, [code]);

	return { state, error };
}
