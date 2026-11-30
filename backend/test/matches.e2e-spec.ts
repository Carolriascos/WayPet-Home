import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';

type MatchBody = {
  id: number;
  similarityPercentage: number;
  status: string;
  lostReport: { id: number; status?: string; pet?: { breed: string } };
  foundReport: { id: number; status?: string; pet?: { breed: string } };
};

type NotificationBody = {
  id: number;
  message: string;
  isRead: boolean;
  match?: { id: number };
};

describe('Coincidencias y avisos (integración)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let dataSource: DataSource;

  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const password = 'Clave1234';

  const makeUser = (label: string) => ({
    name: `${label} Prueba`,
    email: `matches.${label}.${suffix}@waypet.test`,
    phone: '3001112233',
  });

  const ana = makeUser('ana');
  const beto = makeUser('beto');
  const carlos = makeUser('carlos');
  const admin = makeUser('admin');

  // Raza y color únicos: solo estos dos reportes llegan al 100 %, y los datos
  // que ya existan en la base no producen coincidencias (máximo 30 %).
  const pet = {
    breed: `Raza${suffix}`,
    color: `Color${suffix}`,
    size: 'mediano',
    sex: 'macho',
  };

  const reportBody = (type: 'perdida' | 'encontrada', petName: string) => ({
    type,
    petName,
    ...pet,
    characteristics: 'Especie: Perro',
    eventDate: '2026-11-10',
    location: 'Parque del Perro, Cali',
    description: 'Reporte de prueba de integración',
  });

  let anaToken = '';
  let betoToken = '';
  let carlosToken = '';
  let adminToken = '';
  let lostReportId = 0;
  let foundReportId = 0;
  let matchId = 0;
  let anaNotificationId = 0;

  async function registerAndLogin(user: typeof ana): Promise<string> {
    await http
      .post('/api/auth/register')
      .send({ ...user, password })
      .expect(201);
    const login = await http
      .post('/api/auth/login')
      .send({ email: user.email, password })
      .expect(200);
    return (login.body as { access_token: string }).access_token;
  }

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    http = request(app.getHttpServer());
    dataSource = app.get(DataSource);

    anaToken = await registerAndLogin(ana);
    betoToken = await registerAndLogin(beto);
    carlosToken = await registerAndLogin(carlos);
    adminToken = await registerAndLogin(admin);

    // El rol de administrador se asigna en la base de datos.
    await dataSource.query(
      `UPDATE users SET role = 'administrador' WHERE email = $1`,
      [admin.email],
    );
  });

  afterAll(async () => {
    const emails = [ana.email, beto.email, carlos.email, admin.email];
    const ownReports = `SELECT id FROM reports WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1))`;

    await dataSource.query(
      `DELETE FROM notifications WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1))`,
      [emails],
    );
    await dataSource.query(
      `DELETE FROM matches WHERE lost_report_id IN (${ownReports}) OR found_report_id IN (${ownReports})`,
      [emails],
    );
    const pets: { pet_id: number }[] = await dataSource.query(
      `SELECT pet_id FROM reports WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1))`,
      [emails],
    );
    await dataSource.query(
      `DELETE FROM reports WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1))`,
      [emails],
    );
    if (pets.length > 0) {
      await dataSource.query(`DELETE FROM pets WHERE id = ANY($1)`, [
        pets.map((row) => row.pet_id),
      ]);
    }
    await dataSource.query(`DELETE FROM users WHERE email = ANY($1)`, [emails]);
    await app.close();
  });

  it('rechaza las rutas de coincidencias y avisos sin token (401)', async () => {
    await http.get('/api/matches').expect(401);
    await http.get('/api/notifications').expect(401);
    await http.post('/api/matches/report/1').expect(401);
  });

  it('crea el reporte perdido de Ana y el encontrado de Beto', async () => {
    const lost = await http
      .post('/api/reports')
      .set(auth(anaToken))
      .send(reportBody('perdida', 'Max'))
      .expect(201);
    lostReportId = (lost.body as { id: number }).id;

    const found = await http
      .post('/api/reports')
      .set(auth(betoToken))
      .send(reportBody('encontrada', 'Perro hallado'))
      .expect(201);
    foundReportId = (found.body as { id: number }).id;

    expect(lostReportId).toBeGreaterThan(0);
    expect(foundReportId).toBeGreaterThan(0);
  });

  it('no deja generar coincidencias con el reporte de otra persona (403)', async () => {
    await http
      .post(`/api/matches/report/${lostReportId}`)
      .set(auth(carlosToken))
      .expect(403);
  });

  it('genera la coincidencia al 100 % desde el reporte encontrado', async () => {
    const response = await http
      .post(`/api/matches/report/${foundReportId}`)
      .set(auth(betoToken))
      .expect(201);

    const created = (response.body as MatchBody[]).find(
      (match) => match.lostReport.id === lostReportId,
    );

    expect(created).toBeDefined();
    expect(created?.similarityPercentage).toBe(100);
    expect(created?.status).toBe('pendiente');
    matchId = created?.id ?? 0;
  });

  it('no repite una coincidencia que ya existe', async () => {
    const response = await http
      .post(`/api/matches/report/${foundReportId}`)
      .set(auth(betoToken))
      .expect(201);

    const repeated = (response.body as MatchBody[]).filter(
      (match) => match.lostReport.id === lostReportId,
    );
    expect(repeated).toHaveLength(0);
  });

  it('cada usuario ve solo sus coincidencias; el administrador ve todas', async () => {
    const idsFor = async (token: string) => {
      const response = await http
        .get('/api/matches')
        .set(auth(token))
        .expect(200);
      return (response.body as MatchBody[]).map((match) => match.id);
    };

    expect(await idsFor(anaToken)).toContain(matchId);
    expect(await idsFor(betoToken)).toContain(matchId);
    expect(await idsFor(carlosToken)).not.toContain(matchId);
    expect(await idsFor(adminToken)).toContain(matchId);
  });

  it('muestra el detalle con las mascotas y rechaza a quien no es parte (403)', async () => {
    const detail = await http
      .get(`/api/matches/${matchId}`)
      .set(auth(anaToken))
      .expect(200);
    const body = detail.body as MatchBody;

    expect(body.lostReport.pet?.breed).toBe(pet.breed);
    expect(body.foundReport.pet?.breed).toBe(pet.breed);

    await http
      .get(`/api/matches/${matchId}`)
      .set(auth(carlosToken))
      .expect(403);
    await http.get(`/api/matches/${matchId}`).set(auth(adminToken)).expect(200);
    await http.get('/api/matches/99999999').set(auth(anaToken)).expect(404);
  });

  it('lista las coincidencias de un reporte solo a su dueño', async () => {
    const response = await http
      .get(`/api/matches/report/${lostReportId}`)
      .set(auth(anaToken))
      .expect(200);
    expect((response.body as MatchBody[]).map((match) => match.id)).toContain(
      matchId,
    );

    await http
      .get(`/api/matches/report/${lostReportId}`)
      .set(auth(carlosToken))
      .expect(403);
  });

  it('crea un aviso para cada dueño y ninguno para otra persona', async () => {
    const forUser = async (token: string) => {
      const response = await http
        .get('/api/notifications')
        .set(auth(token))
        .expect(200);
      return (response.body as NotificationBody[]).filter(
        (notification) => notification.match?.id === matchId,
      );
    };

    const anaNotices = await forUser(anaToken);
    const betoNotices = await forUser(betoToken);
    const carlosNotices = await forUser(carlosToken);

    expect(anaNotices).toHaveLength(1);
    expect(anaNotices[0].isRead).toBe(false);
    expect(anaNotices[0].message).toContain('100%');
    expect(betoNotices).toHaveLength(1);
    expect(carlosNotices).toHaveLength(0);

    anaNotificationId = anaNotices[0].id;
  });

  it('marca un aviso como leído solo para su dueño (404 para otra persona)', async () => {
    await http
      .patch(`/api/notifications/${anaNotificationId}/read`)
      .set(auth(betoToken))
      .expect(404);

    const read = await http
      .patch(`/api/notifications/${anaNotificationId}/read`)
      .set(auth(anaToken))
      .expect(200);
    expect((read.body as NotificationBody).isRead).toBe(true);
  });

  it('valida el estado y solo deja decidir a quien perdió la mascota', async () => {
    await http
      .patch(`/api/matches/${matchId}/status`)
      .set(auth(anaToken))
      .send({ status: 'otra' })
      .expect(400);

    await http
      .patch(`/api/matches/${matchId}/status`)
      .set(auth(betoToken))
      .send({ status: 'confirmada' })
      .expect(403);

    const confirmed = await http
      .patch(`/api/matches/${matchId}/status`)
      .set(auth(anaToken))
      .send({ status: 'confirmada' })
      .expect(200);
    expect((confirmed.body as MatchBody).status).toBe('confirmada');
  });

  it('al confirmar deja resueltos los dos reportes y bloquea otro cambio (409)', async () => {
    for (const reportId of [lostReportId, foundReportId]) {
      const report = await http
        .get(`/api/reports/${reportId}`)
        .set(auth(anaToken))
        .expect(200);
      expect((report.body as { status: string }).status).toBe('resuelto');
    }

    await http
      .patch(`/api/matches/${matchId}/status`)
      .set(auth(anaToken))
      .send({ status: 'descartada' })
      .expect(409);
  });
});
