// Netlify adapter for the platform-neutral analytics handler in
// assets/edgega/js/handler.js: maps the Netlify Edge Functions context and env
// onto the handler's opts.
//
// The static config export (the path) that Netlify requires is appended in
// layouts/_build/publish-ganetlify.html.
import * as params from '@params';
import { handle } from 'edgega/js/handler.js';

const p = params.edgega;

export default async function edgega(request, context) {
	const geo = context.geo || {};
	const response = await handle(request, {
		path: p.path,
		region: p.region,
		// HUGO_PARAMS_EDGEGA_DEBUG=true may arrive as a string.
		debug: p.debug === true || p.debug === 'true',
		ip: context.ip || '',
		geo: { country: geo.country?.code, regionCode: geo.subdivision?.code, city: geo.city },
		measurementID: p.ga_measurement_id,
		gaApiSecret: Netlify.env.get('GA_API_SECRET'),
		saltSecret: Netlify.env.get('SALT_SECRET'),
		waitUntil: (promise) => context.waitUntil(promise),
	});
	// Netlify continues the request chain on undefined.
	return response ?? undefined;
}
