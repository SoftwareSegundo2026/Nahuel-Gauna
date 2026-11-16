import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/common/configure-app.js';

describe('Chinook catalog (e2e)', () => {
  let app: INestApplication<App>;
  const writeKey = 'test-write-key';

  beforeAll(async () => {
    process.env.CHINOOK_WRITE_KEY = writeKey;
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists and retrieves artists with bounded pagination and validation', async () => {
    const firstPage = await request(app.getHttpServer()).get('/artists?skip=0&limit=1').expect(200);
    expect(firstPage.body).toHaveLength(1);
    expect(firstPage.body[0]).toHaveProperty('id');

    await request(app.getHttpServer()).get('/artists?skip=1000000').expect(200).expect([]);
    await request(app.getHttpServer()).get('/artists?limit=101').expect(400);
    await request(app.getHttpServer()).get('/artists?skip=-1').expect(400);
    await request(app.getHttpServer()).get('/artists/not-a-number').expect(400);
    await request(app.getHttpServer()).get('/artists/0').expect(400);
    await request(app.getHttpServer()).get('/artists/999999999').expect(404);
  });

  it('publishes the generated API contract', async () => {
    await request(app.getHttpServer()).get('/docs').expect(200).expect('Content-Type', /html/);
    const response = await request(app.getHttpServer()).get('/docs-json').expect(200);
    expect(response.body.paths).toHaveProperty('/artists');
    expect(response.body.paths).toHaveProperty('/albums/{id}');
    expect(response.body.paths).toHaveProperty('/genres');
    expect(response.body.paths).toHaveProperty('/tracks');
    expect(response.body.components.securitySchemes['write-key']).toMatchObject({
      type: 'http',
      scheme: 'bearer',
    });
  });

  it('performs validated CRUD and includes related catalog names', async () => {
    const unauthenticated = await request(app.getHttpServer())
      .post('/artists')
      .send({ name: 'Unauthorized artist' })
      .expect(401);
    expect(unauthenticated.body).toHaveProperty('statusCode', 401);
    await request(app.getHttpServer()).patch('/artists/1').send({ name: 'No key' }).expect(401);
    await request(app.getHttpServer()).delete('/artists/1').expect(401);
    await request(app.getHttpServer())
      .post('/artists')
      .set({ Authorization: 'Bearer wrong-key' })
      .send({ name: 'Unauthorized artist' })
      .expect(401);

    const auth = { Authorization: `Bearer ${writeKey}` };
    const artistResponse = await request(app.getHttpServer())
      .post('/artists')
      .set(auth)
      .send({ name: 'TP1 Test Artist' })
      .expect(201);
    const artistId = artistResponse.body.id as number;
    expect(artistResponse.body.name).toBe('TP1 Test Artist');
    await request(app.getHttpServer()).get(`/artists/${artistId}`).expect(200).expect((response) => {
      expect(response.body.name).toBe('TP1 Test Artist');
    });
    await request(app.getHttpServer())
      .patch(`/artists/${artistId}`)
      .set(auth)
      .send({ name: 'Updated TP1 Test Artist' })
      .expect(200);
    await request(app.getHttpServer()).post('/artists').set(auth).send({ name: 7 }).expect(400);
    await request(app.getHttpServer())
      .patch('/artists/999999999')
      .set(auth)
      .send({ name: 'Missing' })
      .expect(404);

    await request(app.getHttpServer())
      .post('/albums')
      .set(auth)
      .send({ title: 'Invalid album', artistId: 999999999 })
      .expect(400);
    await request(app.getHttpServer()).get('/albums/999999999').expect(404);

    const albumResponse = await request(app.getHttpServer())
      .post('/albums')
      .set(auth)
      .send({ title: 'TP1 Test Album', artistId })
      .expect(201);
    const albumId = albumResponse.body.id as number;
    expect(albumResponse.body.artistName).toBe('Updated TP1 Test Artist');
    await request(app.getHttpServer()).get('/albums?skip=0&limit=1').expect(200).expect((response) => {
      expect(response.body).toHaveLength(1);
    });
    await request(app.getHttpServer()).get(`/albums/${albumId}`).expect(200).expect((response) => {
      expect(response.body.artistName).toBe('Updated TP1 Test Artist');
    });
    await request(app.getHttpServer())
      .patch(`/albums/${albumId}`)
      .set(auth)
      .send({ title: 'Updated TP1 Test Album' })
      .expect(200);

    const genreResponse = await request(app.getHttpServer())
      .post('/genres')
      .set(auth)
      .send({ name: 'TP1 Test Genre' })
      .expect(201);
    const genreId = genreResponse.body.id as number;
    await request(app.getHttpServer()).get(`/genres/${genreId}`).expect(200).expect((response) => {
      expect(response.body.name).toBe('TP1 Test Genre');
    });
    await request(app.getHttpServer())
      .patch(`/genres/${genreId}`)
      .set(auth)
      .send({ name: 'Updated TP1 Test Genre' })
      .expect(200);
    await request(app.getHttpServer()).get('/genres?limit=1').expect(200).expect((response) => {
      expect(response.body).toHaveLength(1);
    });

    const mediaTypes = await request(app.getHttpServer()).get('/tracks?limit=1').expect(200);
    expect(mediaTypes.body[0]).toBeDefined();
    await request(app.getHttpServer())
      .post('/tracks')
      .set(auth)
      .send({ name: 'Invalid media type', mediaTypeId: 999999999, milliseconds: 1000, unitPrice: 0.99 })
      .expect(400);

    const trackResponse = await request(app.getHttpServer())
      .post('/tracks')
      .set(auth)
      .send({
        name: 'TP1 Test Track',
        albumId,
        genreId,
        mediaTypeId: 1,
        milliseconds: 180000,
        bytes: 4000000,
        unitPrice: 0.99,
      })
      .expect(201);
    const trackId = trackResponse.body.id as number;
    expect(trackResponse.body).toMatchObject({
      albumTitle: 'Updated TP1 Test Album',
      genreName: 'Updated TP1 Test Genre',
      mediaTypeName: expect.any(String),
    });
    await request(app.getHttpServer()).get('/tracks/999999999').expect(404);
    await request(app.getHttpServer()).get(`/tracks/${trackId}`).expect(200).expect((response) => {
      expect(response.body.mediaTypeName).toBe(trackResponse.body.mediaTypeName);
    });

    const patchResponse = await request(app.getHttpServer())
      .patch(`/tracks/${trackId}`)
      .set(auth)
      .send({ name: 'Updated TP1 Test Track' })
      .expect(200);
    expect(patchResponse.body).toMatchObject({
      name: 'Updated TP1 Test Track',
      albumTitle: 'Updated TP1 Test Album',
      genreName: 'Updated TP1 Test Genre',
    });
    const clearedRelations = await request(app.getHttpServer())
      .patch(`/tracks/${trackId}`)
      .set(auth)
      .send({ albumId: null, genreId: null, composer: null, bytes: null })
      .expect(200);
    expect(clearedRelations.body).toMatchObject({
      albumId: null,
      albumTitle: null,
      genreId: null,
      genreName: null,
      composer: null,
      bytes: null,
    });
    await request(app.getHttpServer())
      .patch(`/tracks/${trackId}`)
      .set(auth)
      .send({ albumId, genreId })
      .expect(200);

    await request(app.getHttpServer()).delete(`/artists/${artistId}`).set(auth).expect(409);
    await request(app.getHttpServer()).delete(`/albums/${albumId}`).set(auth).expect(409);
    await request(app.getHttpServer()).delete(`/genres/${genreId}`).set(auth).expect(409);
    await request(app.getHttpServer()).delete(`/tracks/${trackId}`).set(auth).expect(204);
    await request(app.getHttpServer()).delete(`/albums/${albumId}`).set(auth).expect(204);
    await request(app.getHttpServer()).delete(`/genres/${genreId}`).set(auth).expect(204);
    await request(app.getHttpServer()).delete(`/artists/${artistId}`).set(auth).expect(204);

    await request(app.getHttpServer())
      .post('/genres')
      .set(auth)
      .send({ name: 7 })
      .expect(400);
  });
});
