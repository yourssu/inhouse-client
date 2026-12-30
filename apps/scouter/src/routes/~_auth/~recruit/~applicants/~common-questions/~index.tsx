import { createFileRoute } from '@tanstack/react-router';
import { PageLayout } from '@yourssu-inhouse/exterior/layout';

const RouteComponent = () => <PageLayout.Content title="공통 질문 설계">{null}</PageLayout.Content>;

export const Route = createFileRoute('/_auth/recruit/applicants/common-questions/')({
  component: RouteComponent,
});
