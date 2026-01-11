import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const status = exception.getStatus();
        const errorResponse = exception.getResponse();

        response.status(status).json({
            statusCode: status,
            message: (errorResponse as any).message || errorResponse,
            path: request.url,
            timestamp: new Date().toISOString(),
        });
    }
}

/*
📌 Usage: Filter is used to catch Http Exceptions, return more detailed error responses
- Single route:   @UseFilters(HttpExceptionFilter)
- Whole controller: @UseFilters(HttpExceptionFilter) on class
- Global: app.useGlobalFilters(new HttpExceptionFilter()) in main.ts
*/
