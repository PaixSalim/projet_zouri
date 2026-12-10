function readSavedCasaId(): number | null {
    try {
        const saved = localStorage.getItem('casaId');

        if (!saved) {
            return null;
        }

        const value = Number(saved);

        return Number.isFinite(value) && value > 0
            ? value
            : null;
    } catch {
        return null;
    }
}

let currentCasaId: number | null = readSavedCasaId();
let currentSuperAdmin = false;

export function setTenantScope(
    casaId: number | null,
    isSuperAdmin = false
): void {
    currentCasaId = casaId ?? null;
    currentSuperAdmin = isSuperAdmin;
}

export function clearTenantScope(): void {
    currentCasaId = null;
    currentSuperAdmin = false;
}

export function getTenantCasaId(): number | null {
    return currentCasaId ?? readSavedCasaId();
}

export function isTenantScoped(): boolean {
    return currentCasaId != null;
}

export function isSuperAdminScope(): boolean {
    return currentSuperAdmin;
}

function integer(value: unknown): number | null {
    return typeof value === 'number' && Number.isFinite(value)
        ? value
        : null;
}

function itemCasaId(item: Record<string, unknown>): number | null {
    const ref = item.casa ?? item.casaDTO ?? item.casaInfo;
    if (ref && typeof ref === 'object') {
        const id = integer((ref as Record<string, unknown>).id);
        if (id != null) {
            return id;
        }
    }
    return integer(item.casaId);
}

function isCasaListUrl(path: string): boolean {
    return path === '/casas' || path === '/casas/search';
}

function isExemptPayloadUrl(path: string): boolean {
    if (isCasaListUrl(path) || /^\/casas\//.test(path)) {
        return true;
    }
    if (/^\/users\/(login|logout|refresh|pwd-forget|reset-pwd|me|activate|confirm-email)$/.test(path)) {
        return true;
    }
    return /^\/(plan|permission)(\/|$)/.test(path);
}

export function scopeTenantResponse<T>(url: string, data: T): T {
    if (!isTenantScoped() || data == null || typeof data !== 'object') {
        return data;
    }

    const candidates: unknown[] = Array.isArray(data)
        ? data
        : (data as Record<string, unknown>).content;

    if (!Array.isArray(candidates)) {
        return data;
    }

    const path = url.split('?')[0];
    const casaList = isCasaListUrl(path);
    const scoped = currentCasaId;

    const filtered = candidates.filter((entry) => {
        if (entry == null || typeof entry !== 'object') {
            return true;
        }
        const id = casaList
            ? integer((entry as Record<string, unknown>).id)
            : itemCasaId(entry as Record<string, unknown>);
        if (id == null) {
            return true;
        }
        return id === scoped;
    });

    if (Array.isArray(data)) {
        const arr = data as unknown[];
        arr.splice(0, arr.length, ...filtered);
        return arr as unknown as T;
    }

    (data as Record<string, unknown>).content = filtered;
    return data;
}

export function scopeTenantPayload<T>(url: string, data: T): T {
    if (!isTenantScoped() || data == null || typeof data !== 'object') {
        return data;
    }
    if (Array.isArray(data) || data instanceof FormData) {
        return data;
    }

    const path = url.split('?')[0];
    if (isExemptPayloadUrl(path)) {
        return data;
    }

    const payload = data as Record<string, unknown>;
    const scoped = currentCasaId;

    if (payload.casa && typeof payload.casa === 'object') {
        payload.casa = { id: scoped };
    }
    if (payload.casaDTO && typeof payload.casaDTO === 'object') {
        payload.casaDTO = { id: scoped };
    }
    if (payload.casaInfo && typeof payload.casaInfo === 'object') {
        payload.casaInfo = { id: scoped };
    }
    if (payload.casaId !== undefined) {
        payload.casaId = scoped;
    }

    return payload as unknown as T;
}