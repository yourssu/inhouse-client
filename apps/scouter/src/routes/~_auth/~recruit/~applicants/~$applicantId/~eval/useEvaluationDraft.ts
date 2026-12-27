import type { FieldValues, UseFormReturn } from 'react-hook-form';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

/**
 * 서류 평가·질문 설계 화면이 사라져도 작성 중인 입력을 유지하는 메모리 보관함이에요.
 * QueryClient → 화면·지원자를 식별하는 key → 폼 전체 입력값 순서로 보관해요.
 * 서버의 Query 캐시와는 별개이므로 제출 여부나 서버 데이터는 변경하지 않아요.
 * 새로고침하면 사라지며, QueryClient가 더 이상 참조되지 않으면 보관함도 GC 대상이 돼요.
 * WeakMap 자체가 로그아웃을 감지하거나 개별 지원자 입력을 만료시키지는 않아요.
 */
const drafts = new WeakMap<object, Map<string, FieldValues>>();

/**
 * 지원자 목록을 거쳐 같은 화면으로 돌아오면 마지막 입력을 복원해요.
 * key는 화면·지원자별로 고유해야 하며, 같은 key에는 같은 폼 타입만 사용해야 해요.
 * 반환한 함수는 실제 제출·저장이 성공했을 때 해당 입력 보관본을 삭제하는 용도예요.
 */
export const useEvaluationDraft = <T extends FieldValues, TOutput extends FieldValues>(
  key: string,
  form: UseFormReturn<T, undefined, TOutput>,
) => {
  const client = useQueryClient();
  const { reset, subscribe } = form;

  useEffect(() => {
    let cache = drafts.get(client);
    if (!cache) {
      cache = new Map();
      drafts.set(client, cache);
    }
    const draft = cache.get(key);
    // 보관함에는 여러 폼 타입이 섞이지만, 같은 key는 항상 같은 폼에서 읽고 써요.
    // 이 호출부 계약을 바탕으로 복원 경계에서만 원래 폼 타입으로 좁혀요.
    // 서버 초기값을 유지해야 복원한 입력도 변경된 값(isDirty)으로 비교할 수 있어요.
    if (draft) {
      reset(draft as T, { keepDefaultValues: true });
    }
    // 복원 이후 구독해서 점수·텍스트뿐 아니라 질문 추가·삭제도 함께 보관해요.
    // 복사본을 저장하므로 폼 내부의 후속 변경이 보관한 객체를 직접 수정하지 않아요.
    // subscribe가 반환하는 해제 함수를 Effect cleanup으로 사용해 화면 이탈 시 구독만
    // 종료하고, 보관한 값은 남겨 다음 방문에서 복원할 수 있게 해요.
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => cache.set(key, structuredClone(values)),
    });
  }, [client, key, reset, subscribe]);

  return () => drafts.get(client)?.delete(key);
};
