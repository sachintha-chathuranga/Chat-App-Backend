import { BrevoClient } from "@getbrevo/brevo";
import env from "./env";
import OTP from "../constant/otp";

export const brevo = new BrevoClient({
	apiKey: env.BREVO_API_KEY,
	timeoutInSeconds: 30,
	maxRetries: OTP.MAX_SEND_COUNT,
});
