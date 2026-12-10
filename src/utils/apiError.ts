import axios from 'axios';

/**
 * Message à afficher pour une erreur d'appel API.
 *
 * Pour une erreur client (4xx, hors 401) dont le backend fournit un message
 * (`message` de GlobalExceptionHandler, `detail` de ProblemDetail), on affiche ce
 * message : il explique la règle métier violée. Sinon (erreur réseau, 5xx…), on
 * garde le texte générique fourni par l'écran.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error) || !error.response) {
    return fallback;
  }
  const { status, data } = error.response;
  if (status < 400 || status >= 500 || status === 401) {
    return fallback;
  }
  if (data && typeof data === 'object') {
    const body = data as Record<string, unknown>;
    const fieldErrors = body.fieldErrors;
    if (fieldErrors && typeof fieldErrors === 'object') {
      const details = Object.values(fieldErrors as Record<string, unknown>)
        .filter((v): v is string => typeof v === 'string' && v.length > 0);
      if (details.length > 0) {
        return details.join(' · ');
      }
    }
    for (const key of ['message', 'detail']) {
      const value = body[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value;
      }
    }
  }
  return fallback;
}

export default getApiErrorMessage;
