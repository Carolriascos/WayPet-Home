import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { CluesService } from './clues.service';

describe('CluesService permissions', () => {
  const clue = {
    id: 7,
    user: { id: 10 },
    report: { id: 3 },
    description: 'Avistamiento de prueba válido',
    location: 'Parque central',
    sightedAt: new Date('2026-11-30T10:00:00.000Z'),
    latitude: null,
    longitude: null,
    photoUrl: null,
  } as any;

  let cluesRepository: any;
  let reportsRepository: any;
  let usersRepository: any;
  let service: CluesService;

  beforeEach(() => {
    cluesRepository = {
      findOne: jest.fn().mockResolvedValue({ ...clue, user: { ...clue.user } }),
      save: jest.fn(async (value) => value),
      remove: jest.fn(async () => undefined),
      create: jest.fn((value) => value),
    };
    reportsRepository = { findOne: jest.fn().mockResolvedValue({ id: 3 }) };
    usersRepository = { findOne: jest.fn().mockResolvedValue({ id: 10 }) };
    service = new CluesService(cluesRepository, reportsRepository, usersRepository);
  });

  it('allows the owner to edit an avistamiento', async () => {
    await expect(service.update(7, { location: 'Parque del barrio' }, {
      id: 10, email: 'owner@test.com', role: 'usuario',
    })).resolves.toMatchObject({ location: 'Parque del barrio' });
    expect(cluesRepository.save).toHaveBeenCalledTimes(1);
  });

  it('allows the owner to delete an avistamiento', async () => {
    await expect(service.remove(7, {
      id: 10, email: 'owner@test.com', role: 'usuario',
    })).resolves.toBeUndefined();
    expect(cluesRepository.remove).toHaveBeenCalledTimes(1);
  });

  it('allows an administrator to edit another user avistamiento', async () => {
    await expect(service.update(7, { description: 'Descripción actualizada correctamente' }, {
      id: 99, email: 'admin@test.com', role: 'administrador',
    })).resolves.toMatchObject({ description: 'Descripción actualizada correctamente' });
  });

  it('blocks another regular user from editing or deleting', async () => {
    const stranger = { id: 99, email: 'stranger@test.com', role: 'usuario' as const };
    await expect(service.update(7, { location: 'Otra ubicación' }, stranger))
      .rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.remove(7, stranger))
      .rejects.toBeInstanceOf(ForbiddenException);
  });

  it('returns not found when the avistamiento does not exist', async () => {
    cluesRepository.findOne.mockResolvedValueOnce(null);
    await expect(service.update(404, { location: 'Otra ubicación' }, {
      id: 10, email: 'owner@test.com', role: 'usuario',
    })).rejects.toBeInstanceOf(NotFoundException);
  });
});
