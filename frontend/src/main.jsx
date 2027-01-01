import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { MotionRoot } from "./ez/motion";
import Toasts from "./ez/Toasts";
import "./index.css";

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<MotionRoot>
			<Toasts />
			<App />
		</MotionRoot>
	</StrictMode>,
);
