import {
  CallHandler,
  ClassSerializerInterceptor,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
  RequestTimeoutException,
  StreamableFile,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, finalize, map, timeout } from 'rxjs/operators';

/** Wraps JSON payloads in a stable envelope unless already shaped or non-serializable. */
@Injectable()
export class TransformResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data) => {
        if (data instanceof StreamableFile) {
          return data;
        }
        if (data === undefined) {
          return data;
        }
        if (
          data !== null &&
          typeof data === 'object' &&
          'success' in data &&
          'data' in data
        ) {
          return data;
        }
        return { success: true, data };
      }),
    );
  }
}

/** Logs method, URL, and total request duration (until response completes). */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }
    const req = context
      .switchToHttp()
      .getRequest<{ method: string; url: string }>();
    const started = Date.now();
    const { method, url } = req;

    return next.handle().pipe(
      finalize(() => {
        const ms = Date.now() - started;
        this.logger.log(`${method} ${url} ${ms}ms`);
      }),
    );
  }
}

/** Fails the request if the handler observable does not complete within `ms`. */
@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly ms: number) {}

  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(
      timeout(this.ms),
      catchError((err) =>
        err instanceof TimeoutError
          ? throwError(() => new RequestTimeoutException())
          : throwError(() => err),
      ),
    );
  }
}

/** GET caching via cache-manager; opt-in per route with @CacheKey() or relies on request URL. */
@Injectable()
export class HttpCacheInterceptor extends CacheInterceptor {}

@Injectable()
export class SerializationInterceptor extends ClassSerializerInterceptor {
  constructor(reflector: Reflector) {
    super(reflector, {
      excludeExtraneousValues: false,
    });
  }
}
