import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildOperationNameFromRoute } from '../build-operation-name-from-route';

test('작업 이름은 메서드·리소스·경로 변수로 만든다', () => {
  assert.equal(
    buildOperationNameFromRoute(
      '/applicants/${applicantId}/documents/comments/${commentId}',
      'delete',
    ),
    'deleteDocumentsCommentsByApplicantIdAndCommentId',
  );
  assert.equal(
    buildOperationNameFromRoute('/applicants/${applicantId}/interviews/comments', 'get'),
    'getInterviewsCommentsByApplicantId',
  );
});
