import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ArgumentsHost } from '@nestjs/common';
import { describe, expect, it } from '@jest/globals';
import { GlobalExceptionFilter } from './global-exception.filter';

type ErrorBody = {
  statusCode: number;
  message: string;
  error: string;
  path: string;
  timestamp: string;
};

type MockResponse = {
  status: (code: number) => MockResponse;
  json: (body: ErrorBody) => MockResponse;
};

function executeFilter(exception: unknown) {
  const result: {
    statusCode: number | null;
    body: ErrorBody | null;
  } = {
    statusCode: null,
    body: null,
  };

  const response: MockResponse = {
    status(code: number) {
      result.statusCode = code;
      return response;
    },
    json(body: ErrorBody) {
      result.body = body;
      return response;
    },
  };

  const host = {
    switchToHttp: () => ({
      getRequest: () => ({
        originalUrl: '/api/test',
      }),
      getResponse: () => response,
    }),
  } as unknown as ArgumentsHost;

  const filter = new GlobalExceptionFilter();
  filter.catch(exception, host);

  return result;
}

describe('GlobalExceptionFilter', () => {
  it('devuelve 400 para datos inválidos', () => {
    const result = executeFilter(
      new BadRequestException({
        message: ['Nombre requerido', 'Correo inválido'],
      }),
    );

    expect(result).toMatchObject({
      statusCode: 400,
      body: {
        statusCode: 400,
        message: 'Nombre requerido, Correo inválido',
        error: 'Bad Request',
        path: '/api/test',
      },
    });
  });

  it('devuelve 401 cuando falta autenticación', () => {
    const result = executeFilter(new UnauthorizedException('Sesión inválida'));

    expect(result).toMatchObject({
      statusCode: 401,
      body: {
        message: 'Sesión inválida',
        error: 'Unauthorized',
      },
    });
  });

  it('devuelve 403 cuando no hay permisos', () => {
    const result = executeFilter(new ForbiddenException('No tienes permisos'));

    expect(result).toMatchObject({
      statusCode: 403,
      body: {
        message: 'No tienes permisos',
        error: 'Forbidden',
      },
    });
  });

  it('devuelve 404 cuando no existe el recurso', () => {
    const result = executeFilter(
      new NotFoundException('Reporte no encontrado'),
    );

    expect(result).toMatchObject({
      statusCode: 404,
      body: {
        message: 'Reporte no encontrado',
        error: 'Not Found',
      },
    });

    expect(result.body?.timestamp).toEqual(expect.any(String));
  });

  it('devuelve 500 sin exponer información interna', () => {
    const result = executeFilter(new Error('Información interna confidencial'));

    expect(result).toMatchObject({
      statusCode: 500,
      body: {
        statusCode: 500,
        message: 'Internal server error',
        error: 'Internal Server Error',
      },
    });

    expect(JSON.stringify(result.body)).not.toContain(
      'Información interna confidencial',
    );
  });
});
