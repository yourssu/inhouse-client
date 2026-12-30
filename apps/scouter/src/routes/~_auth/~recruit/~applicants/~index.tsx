import { useSuspenseQueries } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { PageLayout } from '@yourssu-inhouse/exterior/layout';
import { objectKeys } from '@yourssu-inhouse/inhouse-utils/object';
import { Button, ChipTabPrimitive } from '@yourssu-inhouse/interior';
import { InlineButton } from '@yourssu-inhouse/interior';
import { SearchField } from '@yourssu-inhouse/interior';
import { Table } from '@yourssu-inhouse/interior';
import { Suspense, useCallback, useState } from 'react';
import { MdOutlineEditNote } from 'react-icons/md';
import { z } from 'zod/v4';

import type {
  ApplicantsAnalyticsCommonProperties,
  TrackApplicantsEvent,
} from '@/routes/~_auth/~recruit/~applicants/analytics';

import { trackScouterEvent } from '@/analytics/client';
import { ApplicantTabStatusSchema } from '@/apis/applicants/schema';
import { partsOption } from '@/apis/parts/query';
import { semestersNowOption } from '@/apis/semesters/query';
import { Paper } from '@/components/Paper';
import { useSearchState } from '@/hooks/useSearchState';
import { ApplicantsAnalyticsContext } from '@/routes/~_auth/~recruit/~applicants/analytics';
import { ApplicantsTable } from '@/routes/~_auth/~recruit/~applicants/components/ApplicantsTable';
import { applicantTabs } from '@/routes/~_auth/~recruit/~applicants/type';
import { formatRecruitingSemester } from '@/utils/semester';

const applicantTabNamesEn = objectKeys(applicantTabs);

const RouteComponent = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearchState({ from: '/_auth/recruit/applicants/' });
  const [keyword, setKeyword] = useState<string>(search.search ?? '');

  const [{ data: parts }, { data: currentSemester }] = useSuspenseQueries({
    queries: [partsOption(), semestersNowOption()],
  });
  const selectedPart = parts.find(({ partId }) => partId === search.partId);
  const currentSemesterLabel = formatRecruitingSemester(currentSemester);
  const trackApplicantsEvent = useCallback<TrackApplicantsEvent>((eventName, properties) => {
    const commonProperties: ApplicantsAnalyticsCommonProperties = {
      event_schema_version: 'v1',
    };

    trackScouterEvent(eventName, { ...commonProperties, ...properties });
  }, []);

  return (
    <ApplicantsAnalyticsContext.Provider value={trackApplicantsEvent}>
      <PageLayout.Content title="지원자">
        <ChipTabPrimitive
          onTabChange={(value) => {
            const nextTab = applicantTabNamesEn.find((name) => name === value);

            if (nextTab && nextTab !== search.t) {
              trackApplicantsEvent('applicant_tab_selected', { current_tab: nextTab });
              setSearch((prev) => ({ ...prev, t: nextTab, status: undefined, page: undefined }));
            }
          }}
          tab={search.t}
        >
          {applicantTabNamesEn.map((name) => (
            <ChipTabPrimitive.Item key={name} value={name}>
              {applicantTabs[name].name}
            </ChipTabPrimitive.Item>
          ))}
        </ChipTabPrimitive>
        <div className="flex flex-[1_1_0] pt-6">
          <Paper className="flex h-fit min-w-180 grow flex-col gap-6 px-5 py-6">
            <div className="flex items-center gap-2 px-1">
              <SearchField
                className="h-md w-60 p-px"
                onChange={(v) => {
                  const hasSearchQuery = keyword.length > 0;
                  const nextHasSearchQuery = v.length > 0;

                  if (hasSearchQuery !== nextHasSearchQuery) {
                    trackApplicantsEvent('applicant_filter_changed', {
                      current_tab: search.t,
                      has_search_query: nextHasSearchQuery,
                      ...(selectedPart === undefined
                        ? {}
                        : { selected_part: selectedPart.partName }),
                      ...(search.partId === undefined ? {} : { selected_part_id: search.partId }),
                      selected_semester: currentSemesterLabel,
                    });
                  }

                  setSearch((prev) => ({ ...prev, search: v, page: undefined }));
                  setKeyword(v);
                }}
                placeholder="이름으로 검색"
                size="md"
                value={keyword}
                variant="outline"
              />
              {(search.partId || search.status) && (
                <InlineButton
                  className="text-violet600 text-sm font-medium underline"
                  onClick={() => {
                    if (search.partId) {
                      trackApplicantsEvent('applicant_filter_changed', {
                        current_tab: search.t,
                        has_search_query: keyword.length > 0,
                        selected_semester: currentSemesterLabel,
                      });
                    }
                    setSearch((prev) => ({
                      ...prev,
                      partId: undefined,
                      status: undefined,
                      page: undefined,
                    }));
                  }}
                >
                  필터 제거하기
                </InlineButton>
              )}
              {search.t === 'document' && (
                <Button
                  className="ml-auto h-10"
                  left={<MdOutlineEditNote size={14} />}
                  onClick={() => navigate({ to: '/recruit/applicants/document-rubrics' })}
                  size="md"
                  type="button"
                  variant="secondary"
                >
                  문항 설정
                </Button>
              )}
              {search.t === 'interview' && (
                <Button
                  className="ml-auto h-10"
                  left={<MdOutlineEditNote size={14} />}
                  onClick={() => navigate({ to: '/recruit/applicants/common-questions' })}
                  size="md"
                  type="button"
                  variant="secondary"
                >
                  공통 질문 설계
                </Button>
              )}
            </div>
            <Suspense fallback={<Table.Skeleton count={10} />}>
              <ApplicantsTable
                searchKeyword={keyword}
                selectedSemester={currentSemesterLabel}
                semesterId={currentSemester.semesterId}
                tab={search.t}
              />
            </Suspense>
          </Paper>
        </div>
      </PageLayout.Content>
    </ApplicantsAnalyticsContext.Provider>
  );
};

export const Route = createFileRoute('/_auth/recruit/applicants/')({
  component: RouteComponent,
  validateSearch: z.object({
    t: z.enum(applicantTabNamesEn).default('document').catch('document'), // 탭
    page: z.number().optional(),
    search: z.string().optional(),
    partId: z.number().optional(),
    status: ApplicantTabStatusSchema.optional().catch(undefined), // 현재 탭의 심사 상태
  }),
});
