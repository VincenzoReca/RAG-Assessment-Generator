export class ServiceUnavailableError extends Error {
    constructor(message, code, cause) {
        super(message);
        this.name = 'ServiceUnavailableError';
        this.status = 503;
        this.code = code;
        this.cause = cause;
    }
}

export function createServiceUnavailableError(message, code, cause) {
    return new ServiceUnavailableError(message, code, cause);
}

export function isServiceUnavailableError(error) {
    return error instanceof ServiceUnavailableError || error?.status === 503;
}
