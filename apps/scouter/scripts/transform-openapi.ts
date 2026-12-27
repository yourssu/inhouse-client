import { once } from 'es-toolkit/function';
import { isDeepStrictEqual } from 'node:util';
import { defineTransformer } from 'orval';

// Orval이 생성 대상마다 같은 명세를 변환하므로 한 번만 경고합니다.
const warnUnusedLocationPatch = once(() => {
  process.emitWarning(
    'POST 201 Location 헤더 보정이 0건입니다. scripts/transform-openapi.ts의 보정 로직을 제거할 수 있는지 확인하세요.',
  );
});

export const transformOpenApi = defineTransformer((source) => {
  const document = structuredClone(source);
  let hasPatchedLocation = false;
  for (const [path, operation] of Object.entries(document.paths ?? {})) {
    const response = operation.post?.responses?.['201'];
    if (!response || '$ref' in response) {
      continue;
    }
    const headers = response.headers;
    const location = headers?.Location;
    if (!location || '$ref' in location || 'schema' in location) {
      continue;
    }
    if (
      typeof location.description !== 'string' ||
      !isDeepStrictEqual(location, { description: location.description, style: 'simple' })
    ) {
      throw new Error(`Location 보정을 재검토하세요: POST ${path}`);
    }
    headers.Location = { ...location, schema: { type: 'string' } };
    hasPatchedLocation = true;
  }
  if (!hasPatchedLocation) {
    warnUnusedLocationPatch();
  }
  return document;
});
