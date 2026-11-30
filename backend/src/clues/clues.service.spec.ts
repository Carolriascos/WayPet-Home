import { describe, it, expect, jest } from '@jest/globals';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { CluesService } from './clues.service';
import { ClueEntity } from './entities/clue.entity';
import { ReportEntity } from '../reports/entities/report.entity';
import { UserEntity } from '../auth/entities/user.entity';
import type { AuthUser } from '../auth/interfaces/auth-user.interface';

const owner: AuthUser = {
  id: 10,
  email: 'owner@example.test',
  role: 'usuario',
};

const stranger: AuthUser = {
  id: 20,
  email: 'stranger@example.test',
  role: 'usuario',
};

const admin: AuthUser = {
  id: 30,
  email: 'admin@example.test',
  role: 'administrador',
};

function buildService() {
  const clue = {
    id: 7,
    user: { id: 10 },
    report: { id: 3 },
    description: 'Vi una mascota cerca de la entrada',
    location: 'Parque central',
    sightedAt: new Date('2026-11-30T10:00:00Z'),
    latitude: null,
    longitude: null,
    photoUrl: null,
  } as ClueEntity;

  const clues = {
    findOne: jest.fn((): Promise<ClueEntity | null> =>
      Promise.resolve({
        ...clue,
        user: { ...clue.user },
      }),
    ),

    find: jest.fn<Repository<ClueEntity>['find']>(() =>
      Promise.resolve([clue]),
    ),

    save: jest.fn((value: ClueEntity): Promise<ClueEntity> =>
      Promise.resolve(value),
    ),

    remove: jest.fn((): Promise<void> => Promise.resolve()),

    create: jest.fn(
      (value: Partial<ClueEntity>): ClueEntity => value as ClueEntity,
    ),
  };

  const reports = {
    findOne: jest.fn((): Promise<ReportEntity | null> =>
      Promise.resolve({ id: 3 } as ReportEntity),
    ),
  };

  const users = {
    findOne: jest.fn((): Promise<UserEntity | null> =>
      Promise.resolve({ id: 10 } as UserEntity),
    ),
  };

  const service = new CluesService(
    clues as unknown as Repository<ClueEntity>,
    reports as unknown as Repository<ReportEntity>,
    users as unknown as Repository<UserEntity>,
  );

  return { service, clues };
}

describe('CluesService: permisos y operaciones', () => {
  it('permite al creador editar', async () => {
    const { service, clues } = buildService();

    await expect(
      service.update(7, { location: 'Parque del barrio' }, owner),
    ).resolves.toMatchObject({
      location: 'Parque del barrio',
    });

    expect(clues.save).toHaveBeenCalledTimes(1);
  });

  it('permite al creador eliminar', async () => {
    const { service, clues } = buildService();

    await expect(service.remove(7, owner)).resolves.toBeUndefined();

    expect(clues.remove).toHaveBeenCalledTimes(1);
  });

  it('permite al administrador editar y eliminar avistamientos ajenos', async () => {
    const { service, clues } = buildService();

    await expect(
      service.update(
        7,
        {
          description: 'Descripción actualizada en un avistamiento',
        },
        admin,
      ),
    ).resolves.toMatchObject({
      description: 'Descripción actualizada en un avistamiento',
    });

    await expect(service.remove(7, admin)).resolves.toBeUndefined();

    expect(clues.save).toHaveBeenCalledTimes(1);
    expect(clues.remove).toHaveBeenCalledTimes(1);
  });

  it('impide editar y eliminar a otro usuario; no escribe en la BD', async () => {
    const { service, clues } = buildService();

    await expect(
      service.update(7, { location: 'Otro parque' }, stranger),
    ).rejects.toBeInstanceOf(ForbiddenException);

    await expect(service.remove(7, stranger)).rejects.toBeInstanceOf(
      ForbiddenException,
    );

    expect(clues.save).not.toHaveBeenCalled();
    expect(clues.remove).not.toHaveBeenCalled();
  });

  it('responde no encontrado si no existe', async () => {
    const { service, clues } = buildService();

    clues.findOne.mockResolvedValueOnce(null);

    await expect(
      service.update(999, { location: 'Otro parque' }, owner),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('consulta el propietario para identificar los controles permitidos', async () => {
    const { service, clues } = buildService();

    await service.findAll();

    expect(clues.find).toHaveBeenCalledWith(
      expect.objectContaining({
        relations: {
          report: { pet: true },
          user: true,
        },
      }),
    );
  });
});
