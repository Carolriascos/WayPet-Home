import { describe, it, expect, jest } from '@jest/globals';
import { CluesController } from './clues.controller';
import { CluesService } from './clues.service';
import { ClueEntity } from './entities/clue.entity';

jest.mock('../auth/guards/jwt-auth.guard', () => ({
  JwtAuthGuard: class MockJwtAuthGuard {
    canActivate() {
      return true;
    }
  },
}));
describe('CluesController: respuesta pública', () => {
  it('devuelve userId para permisos visuales sin exponer datos privados del usuario', async () => {
    const clue = {
      id: 7,
      description: 'Avistamiento de una mascota cerca del parque',
      user: {
        id: 10,
        name: 'Nombre interno',
        email: 'privado@example.test',
      },
    } as ClueEntity;

    const service = {
      findAll: jest.fn((): Promise<ClueEntity[]> => Promise.resolve([clue])),
    };

    const controller = new CluesController(service as unknown as CluesService);

    const result = await controller.findAll();

    expect(result).toEqual([expect.objectContaining({ id: 7, userId: 10 })]);

    expect(result[0]).not.toHaveProperty('user');
    expect(result[0]).not.toHaveProperty('email');
  });
});
