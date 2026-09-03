export interface TaxStreemFieldError {
    field: string;
    message: string;
}

export class TaxStreemError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'TaxStreemError';
        this.status = status;
    }
}

export class TaxStreemValidationError extends TaxStreemError {
    errors: TaxStreemFieldError[];

    constructor(message: string, status: number, errors: TaxStreemFieldError[]) {
        super(message, status);
        this.name = 'TaxStreemValidationError';
        this.errors = errors;
    }
}