import { NextFunction, Request, Response } from "express";

export class HttpError extends Error {
    constructor(
        public statusCode: number,
        message: string,
    ) {
        super(message);
    }
}

export function errorMiddleware(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction,
) {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof HttpError) {
        return res.status(error.statusCode).json({
            message: error.message,
            statusCode: error.statusCode,
        });
    }

    console.error(error);

    return res.status(500).json({
        message: "Internal server error",
        statusCode: 500,
    });
}