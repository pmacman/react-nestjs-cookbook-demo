import { Buffer } from 'node:buffer';
import { MediaRepository } from '@cookbook/data-access';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { MediaModule } from '../src/media/media.module.js';

describe('Media (e2e)', () => {
  let app: INestApplication<App>;
  const repository = {
    findMetadataById: vi.fn(),
    findContentById: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleFixture = await Test.createTestingModule({
      imports: [MediaModule],
    })
      .overrideProvider(MediaRepository)
      .useValue(repository)
      .compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns media metadata by id', async () => {
    const metadata = {
      id: 1,
      fileName: 'photo.png',
      mimeType: 'image/png',
      sizeBytes: 5,
      width: 1,
      height: 1,
    };
    repository.findMetadataById.mockResolvedValue(metadata);

    await request(app.getHttpServer())
      .get('/api/media/1')
      .expect(200)
      .expect(metadata);
    expect(repository.findMetadataById).toHaveBeenCalledWith(1);
  });

  it('returns media content with its MIME type', async () => {
    const data = Buffer.from('image');
    repository.findContentById.mockResolvedValue({
      data,
      mimeType: 'image/png',
    });

    const response = await request(app.getHttpServer())
      .get('/api/media/1/content')
      .buffer(true)
      .parse((res, callback) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => callback(null, Buffer.concat(chunks)));
      })
      .expect(200)
      .expect('Content-Type', /^image\/png/);

    expect(response.body).toEqual(data);
    expect(repository.findContentById).toHaveBeenCalledWith(1);
  });

  it('returns 404 for missing metadata or content', async () => {
    repository.findMetadataById.mockResolvedValue(null);
    repository.findContentById.mockResolvedValue(null);

    await request(app.getHttpServer()).get('/api/media/42').expect(404);
    await request(app.getHttpServer())
      .get('/api/media/42/content')
      .expect(404);
  });

  it.each(['abc', '1.5'])('rejects invalid media id %s', async (id) => {
    await request(app.getHttpServer()).get(`/api/media/${id}`).expect(400);
    expect(repository.findMetadataById).not.toHaveBeenCalled();
  });
});
