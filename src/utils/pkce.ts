// PKCE (Proof Key for Code Exchange) helper functions
// Used for secure OAuth 2.0 Authorization Code Flow in frontend-only apps

/**
 * Generate a random string for PKCE code verifier
 * @param length - Length of the random string (recommended: 128)
 * @returns Random string
 */
export function generateRandomString(length: number): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  for (let i = 0; i < length; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

/**
 * Generate code challenge from code verifier using SHA256
 * @param verifier - The code verifier string
 * @returns Base64URL encoded SHA256 hash
 */
export async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  
  // Convert to base64url encoding
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Generate PKCE code verifier and challenge pair
 * @returns Object with codeVerifier and codeChallenge
 */
export async function generatePKCEPair(): Promise<{ codeVerifier: string; codeChallenge: string }> {
  const codeVerifier = generateRandomString(128);
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  
  return {
    codeVerifier,
    codeChallenge
  };
}

/**
 * Store PKCE values in localStorage
 * @param codeVerifier - The code verifier
 * @param state - Optional state parameter for CSRF protection
 */
export function storePKCEValues(codeVerifier: string, state?: string): void {
  localStorage.setItem('spotify_code_verifier', codeVerifier);
  if (state) {
    localStorage.setItem('spotify_state', state);
  }
}

/**
 * Retrieve PKCE values from localStorage
 * @returns Object with codeVerifier and state
 */
export function getPKCEValues(): { codeVerifier: string | null; state: string | null } {
  return {
    codeVerifier: localStorage.getItem('spotify_code_verifier'),
    state: localStorage.getItem('spotify_state')
  };
}

/**
 * Clear PKCE values from localStorage
 */
export function clearPKCEValues(): void {
  localStorage.removeItem('spotify_code_verifier');
  localStorage.removeItem('spotify_state');
}
