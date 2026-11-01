import {CookieOptions} from 'express';
import env from './env';

export const cookieOptions: CookieOptions = {
	// Flags the cookie to be accessible only by the web server.
	httpOnly: true,
	// 'strict'	Only sends cookies in same-site contexts. Frontend: https://myapp.com Backend:  https://api.myapp.com
	// 'lax'	Allows cookies with same-site requests and certain top-level cross-site navigations.
	// 'none'	Allows cookies in cross-site requests. Requires secure: true in modern browsers. Frontend: https://myapp.com Backend:  https://myapi.net
	sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
	// Sends the cookie only over HTTPS connections.
	secure: env.NODE_ENV === 'production',
	// Convenient option for setting the expiry time relative to the current time in **milliseconds**.
	maxAge: 24 * 60 * 60 * 1000,
};
