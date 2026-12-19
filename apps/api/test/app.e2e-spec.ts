import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

const ADMIN = { username: 'admin', password: 'admin-password-1' };
const STAFF = { username: 'staff', password: 'staff-password-1' };

describe('Hotel Asset API', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let staffToken: string;
  let http: ReturnType<typeof request>;

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  const login = async (creds: { username: string; password: string }) => {
    const res = await request(app.getHttpServer()).post('/auth/login').send(creds).expect(200);
    return res.body.accessToken as string;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);

    await prisma.user.createMany({
      data: [
        { username: ADMIN.username, passwordHash: await bcrypt.hash(ADMIN.password, 4), role: 'admin' },
        { username: STAFF.username, passwordHash: await bcrypt.hash(STAFF.password, 4), role: 'user' },
      ],
    });
    adminToken = await login(ADMIN);
    staffToken = await login(STAFF);
    http = request(app.getHttpServer());
  });

  afterAll(async () => {
    await app.close();
  });

  describe('authentication & authorization', () => {
    it('rejects requests without a token', async () => {
      await http.get('/entities').expect(401);
      await http.post('/entities').send({ name: 'x' }).expect(401);
    });

    it('rejects wrong credentials with a uniform error', async () => {
      const wrongPassword = await http
        .post('/auth/login')
        .send({ username: ADMIN.username, password: 'nope-nope' })
        .expect(401);
      const unknownUser = await http
        .post('/auth/login')
        .send({ username: 'ghost', password: 'nope-nope' })
        .expect(401);
      expect(wrongPassword.body.message).toBe(unknownUser.body.message);
      expect(wrongPassword.body.code).toBe('UNAUTHORIZED');
    });

    it('forbids non-admins from managing users', async () => {
      await http.get('/users').set(auth(staffToken)).expect(403);
      await http.get('/users').set(auth(adminToken)).expect(200);
    });

    it('rotates refresh tokens and revokes them on logout', async () => {
      const agent = request.agent(app.getHttpServer());
      await agent.post('/auth/login').send(ADMIN).expect(200);
      const first = await agent.post('/auth/refresh').expect(200);
      expect(first.body.accessToken).toEqual(expect.any(String));
      await agent.post('/auth/logout').expect(204);
      await agent.post('/auth/refresh').expect(401);
    });
  });

  describe('validation', () => {
    it('returns a structured 400 for invalid bodies', async () => {
      const res = await http.post('/entities').set(auth(adminToken)).send({ name: '' }).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('returns 404 for unknown records', async () => {
      await http.patch('/entities/9999').set(auth(adminToken)).send({ name: 'x' }).expect(404);
    });
  });

  describe('stock workflow', () => {
    let entityId: number;
    let roomA: number;
    let roomB: number;
    let materialId: number;

    const stockOf = async (locationId: number): Promise<number> => {
      const res = await http.get('/inventory').set(auth(adminToken)).expect(200);
      const item = (res.body as Array<{ locationId: number; quantity: number }>).find(
        (i) => i.locationId === locationId,
      );
      return item?.quantity ?? 0;
    };

    beforeAll(async () => {
      entityId = (await http.post('/entities').set(auth(adminToken)).send({ name: 'Main wing' }).expect(201))
        .body.id;
      roomA = (
        await http
          .post('/locations')
          .set(auth(adminToken))
          .send({ name: 'Room 101', color: '#ff0000', entityId })
          .expect(201)
      ).body.id;
      roomB = (
        await http
          .post('/locations')
          .set(auth(adminToken))
          .send({ name: 'Room 102', color: '#00ff00', entityId })
          .expect(201)
      ).body.id;
      materialId = (
        await http.post('/materials').set(auth(adminToken)).send({ name: 'Lamp', price: 25.5 }).expect(201)
      ).body.id;
    });

    it('lists a material as unused until it is stocked', async () => {
      const before = await http.get('/materials?unused=true').set(auth(adminToken)).expect(200);
      expect(before.body.map((m: { id: number }) => m.id)).toContain(materialId);

      await http
        .post('/inventory')
        .set(auth(adminToken))
        .send({ materialId, locationId: roomA, quantity: 10 })
        .expect(201);

      const after = await http.get('/materials?unused=true').set(auth(adminToken)).expect(200);
      expect(after.body.map((m: { id: number }) => m.id)).not.toContain(materialId);
    });

    it('accumulates stock added twice to the same location', async () => {
      await http
        .post('/inventory')
        .set(auth(adminToken))
        .send({ materialId, locationId: roomA, quantity: 5 })
        .expect(201);
      expect(await stockOf(roomA)).toBe(15);
    });

    it('transfers stock and records the acting user from the token', async () => {
      const res = await http
        .post('/transfers')
        .set(auth(staffToken))
        .send({ materialId, fromLocationId: roomA, toLocationId: roomB, quantity: 6 })
        .expect(201);
      expect(res.body.user.username).toBe(STAFF.username);
      expect(await stockOf(roomA)).toBe(9);
      expect(await stockOf(roomB)).toBe(6);
    });

    it('rejects an over-sized transfer and leaves everything untouched', async () => {
      const transfersBefore = (await http.get('/transfers').set(auth(adminToken))).body.length;
      const res = await http
        .post('/transfers')
        .set(auth(adminToken))
        .send({ materialId, fromLocationId: roomA, toLocationId: roomB, quantity: 1000 })
        .expect(409);
      expect(res.body.code).toBe('INSUFFICIENT_STOCK');
      expect(await stockOf(roomA)).toBe(9);
      expect(await stockOf(roomB)).toBe(6);
      expect((await http.get('/transfers').set(auth(adminToken))).body.length).toBe(transfersBefore);
    });

    it('writes off stock and removes the row when it reaches zero', async () => {
      await http
        .post('/write-offs')
        .set(auth(adminToken))
        .send({ materialId, locationId: roomB, quantity: 6, reason: 'Broken' })
        .expect(201);
      expect(await stockOf(roomB)).toBe(0);
      const inventory = (await http.get('/inventory').set(auth(adminToken))).body as Array<{
        locationId: number;
      }>;
      expect(inventory.some((i) => i.locationId === roomB)).toBe(false);
    });

    it('counts transfers and write-offs per user', async () => {
      const users = (await http.get('/users').set(auth(adminToken)).expect(200)).body as Array<{
        username: string;
        transferCount: number;
        writeOffCount: number;
      }>;
      expect(users.find((u) => u.username === STAFF.username)?.transferCount).toBe(1);
      expect(users.find((u) => u.username === ADMIN.username)?.writeOffCount).toBe(1);
    });

    it('refuses to delete an entity that still has locations', async () => {
      await http.delete(`/entities/${entityId}`).set(auth(adminToken)).expect(409);
    });
  });
});
