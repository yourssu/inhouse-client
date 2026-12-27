import type { OpenApiDocument, OpenApiResponseObject } from 'orval';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { transformOpenApi } from '../transform-openapi';

const location = { description: '/applicants/{applicantId}', style: 'simple' } as const;

const withLocation = (
  header: NonNullable<OpenApiResponseObject['headers']>[string],
): OpenApiDocument => ({
  openapi: '3.1.0',
  info: { title: 'Scouter', version: '1' },
  paths: {
    '/applicants': {
      post: {
        responses: { 201: { description: 'Created', headers: { Location: header } } },
      },
    },
  },
});

// Orval 타입에서 필수인 schema를 제거해 서버가 보내는 불완전한 헤더를 재현합니다.
const withoutLocationSchema = (header: { description: string; style?: 'simple' }) => {
  const locationHeader = { ...header, schema: { type: 'string' } } as const;
  const document = withLocation(locationHeader);
  Reflect.deleteProperty(locationHeader, 'schema');
  return document;
};

test('원본을 보존하고 POST 201 Location에 누락된 문자열 스키마를 추가한다', async (t) => {
  const warning = t.mock.method(process, 'emitWarning', () => {});
  const source = withoutLocationSchema(location);
  const original = structuredClone(source);
  const result = await transformOpenApi(source);
  assert.deepEqual(result, withLocation({ ...location, schema: { type: 'string' } }));
  assert.deepEqual(source, original);
  assert.equal(warning.mock.callCount(), 0);
});

test('보정이 0건이면 서버의 Location 스키마를 보존하고 한 번만 경고한다', async (t) => {
  const warning = t.mock.method(process, 'emitWarning', () => {});
  const source = withLocation({ ...location, schema: { type: 'string', format: 'uri' } });
  const original = structuredClone(source);
  assert.deepEqual(await transformOpenApi(source), original);
  await transformOpenApi(source);
  assert.equal(warning.mock.callCount(), 1);
  assert.match(String(warning.mock.calls[0].arguments[0]), /Location 헤더 보정이 0건/);
});

test('예상하지 못한 Location 형식이면 생성을 중단한다', async () => {
  await assert.rejects(
    async () => transformOpenApi(withoutLocationSchema({ description: 'URL' })),
    /Location 보정/,
  );
});
