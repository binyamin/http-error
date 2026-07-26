/**
 * An HTTP error class for JavaScript runtimes.
 *
 * @example
 * ```js
 * import { HttpError } from '@binyamin/http-error';
 *
 * app.get('/foo', () => {
 * 	throw new HttpError(404);
 * });
 * ```
 * @module
 */

import {
	type ErrorStatus,
	isClientErrorStatus,
	STATUS_TEXT,
	type StatusText,
} from './status.ts';

export interface HttpErrorOptions extends ErrorOptions {
	/**
	 * Whether the error details should be visible to end-users.
	 * By default, this value is `false` if {@linkcode HttpError} is a server error (5xx).
	 */
	expose?: boolean;
	data?: Record<string, unknown>;
}

export interface HttpErrorPayload {
	name: Pick<StatusText, ErrorStatus>[ErrorStatus];
	code: ErrorStatus;
	message?: string;
	data?: Record<string, unknown>;
}

export class HttpError extends Error {
	#status: ErrorStatus;
	#expose: boolean;
	#json: HttpErrorPayload;

	constructor(
		status: ErrorStatus = 500,
		message?: string,
		options?: HttpErrorOptions,
	) {
		super(message ?? STATUS_TEXT[status], options);
		this.#status = status;
		this.#expose = options?.expose ?? isClientErrorStatus(this.status);

		this.#json = {
			name: STATUS_TEXT[this.status],
			code: this.status,
			message,
			data: options?.data,
		};
	}

	get status(): ErrorStatus {
		return this.#status;
	}

	/**
	 * Whether the error details should be visible to end-users.
	 *
	 * @see {@linkcode HttpErrorOptions['expose']}
	 */
	get expose(): boolean {
		return this.#expose;
	}

	toJSON(): HttpErrorPayload {
		return this.#json;
	}

	static from(error: Error, status: ErrorStatus = 500): HttpError {
		if (error instanceof HttpError) {
			return error;
		}

		return new HttpError(status, error.message, {
			cause: error,
		});
	}
}
