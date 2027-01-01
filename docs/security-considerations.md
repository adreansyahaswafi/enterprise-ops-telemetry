# Security considerations

## What is simulated

Authentication is mocked. The API keeps opaque tokens in memory and the demo password is public.
Restarting the API ends every session.

## Enforcement

- The permission matrix lives in `src/features/authentication/permissions.ts`.
- The API enforces it on every equipment route (401 without a session, 403 without the permission).
- Route guards and hidden links in the browser are usability features, not a security boundary.
- A 401, or reaching the expiry time, ends the session and clears the query cache.

## Live connection

The WebSocket sends the token in its first message, not in the URL, so it does not end up in access
logs. The server closes the socket with code 4401 for an unknown or expired session, and checks the
session again before every broadcast. A production system should also check the `Origin` header and
limit message size and rate.

## Token storage

The session is kept in `localStorage` so that it survives a reload and stays consistent across tabs.
Any script running on the page can read it, so a cross-site scripting flaw would expose the token.
React escapes rendered text and the app uses no `dangerouslySetInnerHTML`. A production system
should add a Content Security Policy and prefer an HttpOnly cookie behind a backend-for-frontend.

## Integrating Microsoft Entra ID (OAuth 2.0 Authorization Code Flow with PKCE)

1. Register the app as a **single-page application** with its redirect URI. A SPA holds no client
   secret.
2. Define app roles `Administrator`, `OperationsManager` and `Operator`, and assign them to users or
   groups.
3. Use MSAL (`@azure/msal-browser`, `@azure/msal-react`). On sign-in it creates a `code_verifier`,
   sends its SHA-256 `code_challenge` to `/authorize`, then exchanges the returned code together with
   the verifier at `/token`. An intercepted code is useless without the verifier.
4. Request a scope exposed by the API, and send the access token as a Bearer token. MSAL renews it
   silently and falls back to an interactive sign-in when it cannot.
5. The API validates signature, issuer, audience and expiry, then maps the `roles` claim to the
   permission matrix.

What changes here: `LoginPage` calls `loginRedirect`, the auth store is filled from the MSAL account,
and `configureApiAuth` obtains the token from `acquireTokenSilent` (which makes `getToken`
asynchronous). Guards and the permission matrix stay as they are.
