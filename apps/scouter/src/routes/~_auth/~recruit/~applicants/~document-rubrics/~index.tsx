import { createFileRoute } from '@tanstack/react-router';
import { PageLayout } from '@yourssu-inhouse/exterior/layout';

const RouteComponent = () => <PageLayout.Content title="문항 설정">{null}</PageLayout.Content>;

export const Route = createFileRoute('/_auth/recruit/applicants/document-rubrics/')({
  component: RouteComponent,
});
