import ky from 'ky';
import assert from 'node:assert/strict';
import { mock, test, type TestContext } from 'node:test';
import { ZodError } from 'zod/v4';

const mockResponse = (t: TestContext, response: Response) =>
  t.mock.method(globalThis, 'fetch', async () => response);

const api = ky.create({ prefix: 'https://scouter.test', retry: 0 });
mock.module(new URL('../src/apis/api.ts', import.meta.url), {
  namedExports: { api },
});
const { patchApplicantDocumentComment } = await import('../src/apis/documents/index');
const { createDocumentComment, readAllDocumentComments } =
  await import('../src/apis/documents/generated/comments.gen');
const { applicantDocumentCommentsOption, commentsQueryKey } =
  await import('../src/apis/documents/query');

const comment = {
  author: { nickname: 'Rookie', part: 'Frontend', userId: 3 },
  commentId: 7,
  content: '확인했어요.',
  isEdited: false,
  sectionId: 2,
};

test('조회: 날짜 생략을 허용하고 부모 ID의 생략과 null을 동일하게 처리한다', async (t) => {
  const root = { ...comment, commentId: 8, parentCommentId: null };
  mockResponse(t, Response.json([comment, root]));

  assert.deepEqual(await readAllDocumentComments(11), [
    { ...comment, parentCommentId: null },
    root,
  ]);
});

test('조회: 잘못된 응답은 화면에 전달하지 않는다', async (t) => {
  mockResponse(t, Response.json([{ ...comment, content: 12 }]));
  await assert.rejects(readAllDocumentComments(11), ZodError);
});

test('등록: 답글 정보를 전송하고 본문 없는 201 응답을 성공으로 처리한다', async (t) => {
  const data = { content: '새 코멘트', sectionId: 2, parentCommentId: 7 };
  let sentBody: unknown;
  t.mock.method(globalThis, 'fetch', async (request: Request) => {
    sentBody = await request.json();
    return new Response(null, { status: 201 });
  });

  assert.equal(await createDocumentComment(11, data), undefined);
  assert.deepEqual(sentBody, data);
});

test('등록: 빈 내용은 요청 전에 차단한다', async (t) => {
  const fetch = mockResponse(t, new Response(null, { status: 201 }));
  await assert.rejects(
    async () => createDocumentComment(11, { content: '', sectionId: 2 }),
    ZodError,
  );
  assert.equal(fetch.mock.callCount(), 0);
});

test('수정: 공유 응답 스키마의 날짜·부모 ID 생략 처리를 유지한다', async (t) => {
  const editedComment = { ...comment, content: '수정했어요.', isEdited: true };
  mockResponse(t, Response.json(editedComment));

  const result = await patchApplicantDocumentComment({
    applicantId: 11,
    commentId: 7,
    data: { content: editedComment.content },
  });
  assert.deepEqual(result, { ...editedComment, parentCommentId: null });
});

test('조회 설정과 등록 후 갱신은 같은 지원자의 코멘트 키를 사용한다', () => {
  assert.deepEqual(applicantDocumentCommentsOption(11).queryKey, commentsQueryKey(11));
  assert.notDeepEqual(applicantDocumentCommentsOption(12).queryKey, commentsQueryKey(11));
});
