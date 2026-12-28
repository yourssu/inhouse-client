import { useSuspenseQuery } from '@tanstack/react-query';
import { Lottie } from '@toss/lottie';
import { useDelayedValue } from '@yourssu-inhouse/inhouse-react/hooks';
import { objectKeys, objectValues } from '@yourssu-inhouse/inhouse-utils/object';
import { Pagination, Result, Table } from '@yourssu-inhouse/interior';
import { lotties } from '@yourssu-inhouse/resources';
import clsx from 'clsx';
import { assert, clamp, compact, invert } from 'es-toolkit';
import { startTransition } from 'react';

import { applicantsOption } from '@/apis/applicants/query';
import { partsOption } from '@/apis/parts/query';
import { usePaginatedItems } from '@/hooks/usePaginatedItems';
import { useSearchState } from '@/hooks/useSearchState';
import { useApplicantsAnalytics } from '@/routes/~_auth/~recruit/~applicants/analytics';
import { ApplicantActionButton } from '@/routes/~_auth/~recruit/~applicants/components/ApplicantActionButton';
import {
  type ApplicantTabNameType,
  applicantTabs,
} from '@/routes/~_auth/~recruit/~applicants/type';
import { partNameKo, type PartNameKoType } from '@/types/parts';
import { formatSemester } from '@/utils/semester';

interface ApplicantsTableProps {
  searchKeyword: string;
  selectedSemester?: string;
  semesterId?: number;
  tab: ApplicantTabNameType;
}

export const ApplicantsTable = ({
  searchKeyword,
  selectedSemester,
  semesterId,
  tab,
}: ApplicantsTableProps) => {
  const [search, setSearch] = useSearchState({ from: '/_auth/recruit/applicants/' });
  const trackApplicantsEvent = useApplicantsAnalytics();

  const { data: parts } = useSuspenseQuery(partsOption());
  const part = parts.find(({ partId }) => partId === search.partId);

  const { data: applicants } = useSuspenseQuery(
    applicantsOption({
      partId: search.partId,
      semesterId,
      name: useDelayedValue(searchKeyword) || undefined,
    }),
  );

  const isInterviewTab = tab === 'interview';
  const { getStatus, statusLabels } = applicantTabs[tab];

  const applicantRows = applicants.flatMap((applicant) => {
    const reviewStatus = getStatus(applicant);
    const isFilteredOut =
      reviewStatus === null || (search.status && reviewStatus !== search.status);
    if (isFilteredOut) {
      return [];
    }

    const isReviewCompleted = reviewStatus === 'PASSED' || reviewStatus === 'FAILED';
    return [{ applicant, isReviewCompleted, reviewStatus }];
  });
  const sortedRows = applicantRows.toSorted(
    (a, b) => Number(a.isReviewCompleted) - Number(b.isReviewCompleted),
  );

  const pageSize = 10;
  const {
    items: paginatedRows,
    page,
    totalPages,
  } = usePaginatedItems(sortedRows, {
    currentPage: clamp(search.page ?? 1, 1, Math.max(1, Math.ceil(sortedRows.length / pageSize))),
    pageSize,
  });

  const onPartFilterChange = (v: PartNameKoType) => {
    const partNameEn = invert(partNameKo)[v];
    const part = parts.find(({ partName }) => partName === partNameEn);
    assert(!!part, '존재하지 않는 파트를 선택했어요.');

    if (part.partId !== search.partId) {
      trackApplicantsEvent('applicant_filter_changed', {
        current_tab: tab,
        has_search_query: searchKeyword.length > 0,
        selected_part: part.partName,
        selected_part_id: part.partId,
        ...(selectedSemester === undefined ? {} : { selected_semester: selectedSemester }),
      });
    }

    startTransition(() => {
      setSearch((prev) => ({ ...prev, partId: part.partId, page: undefined }));
    });
  };

  const onStatusFilterChange = (label: string) => {
    const status = objectKeys(statusLabels).find((key) => statusLabels[key] === label);

    startTransition(() => {
      setSearch((prev) => ({ ...prev, status, page: undefined }));
    });
  };

  return (
    <>
      <Table
        className="[&_th]:border-grey100 [&_td]:px-3 [&_th]:border-b [&_th]:px-3 [&_th]:font-medium"
        rowCount={paginatedRows.length}
      >
        <Table.Head>
          <Table.Th
            align="left"
            className="grow-2"
          >{`지원자 목록 · ${applicantRows.length}명`}</Table.Th>
          <Table.ThSelect
            items={objectValues(partNameKo)}
            onValueChange={onPartFilterChange}
            placeholder="지원 파트"
            value={part && partNameKo[part.partName]}
          />
          <Table.Th className="min-w-50">학과</Table.Th>
          <Table.Th>현재 학기</Table.Th>
          {isInterviewTab && <Table.Th>면접 일정</Table.Th>}
          <Table.ThSelect
            items={compact(objectValues(statusLabels))}
            onValueChange={onStatusFilterChange}
            placeholder="심사 상태"
            value={search.status && statusLabels[search.status]}
          />
          <Table.Th>평가</Table.Th>
        </Table.Head>
        <Table.Body>
          {paginatedRows.map(({ applicant, isReviewCompleted, reviewStatus }) => (
            <Table.Row
              className={clsx(
                'border-grey100 rounded-none border-b',
                isReviewCompleted ? 'bg-tableBackground' : 'bg-transparent',
              )}
              key={applicant.applicantId}
            >
              <Table.Cell align="left" className="text-neutral grow-2 font-medium">
                <span className="shrink-0">{applicant.name}</span>
              </Table.Cell>
              <Table.Cell>{partNameKo[applicant.part]}</Table.Cell>
              <Table.Cell className="min-w-50">{applicant.department}</Table.Cell>
              <Table.Cell>{formatSemester(applicant.academicSemester)}</Table.Cell>
              {isInterviewTab && <Table.Cell />}
              <Table.Cell>
                <span className="flex items-center gap-1.5 font-medium">
                  {!isReviewCompleted && <span className="bg-violet300 size-1.5 rounded-full" />}
                  {statusLabels[reviewStatus]}
                </span>
              </Table.Cell>
              <Table.Cell>
                <ApplicantActionButton
                  applicant={applicant}
                  hasAssignment={parts.some(
                    (part) => part.partId === applicant.partId && part.hasAssignment,
                  )}
                  recruitmentStep={tab}
                />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {paginatedRows.length === 0 && (
        <Result
          description="검색어를 변경하거나 필터를 제거해보세요."
          figure={<Lottie className="size-10" delay={0.2} json={lotties.empty} />}
          title="검색된 지원자가 없어요"
        />
      )}
      {totalPages > 1 && (
        <div className="flex w-full justify-end">
          <Pagination
            currentPage={page}
            onPageChange={(nextPage) => setSearch((prev) => ({ ...prev, page: nextPage }))}
            totalPages={totalPages}
          />
        </div>
      )}
    </>
  );
};
