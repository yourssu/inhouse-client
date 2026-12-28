import { Link, type LinkOptions } from '@tanstack/react-router';
import { Divider } from '@yourssu-inhouse/interior';
import clsx from 'clsx';

import { Paper } from '@/components/Paper';

interface ApplicantNavigatorItem {
  id: number;
  isCompleted: boolean;
  isCurrent: boolean;
  linkOptions: LinkOptions;
  name: string;
}

interface ApplicantNavigatorProps {
  items: ApplicantNavigatorItem[];
}

export const ApplicantNavigator = ({ items }: ApplicantNavigatorProps) => {
  const completedCount = items.filter((item) => item.isCompleted).length;

  return (
    <Paper
      aria-label="지원자 탐색"
      className="max-h-full min-h-0 w-42 min-w-42 flex-col self-start overflow-hidden px-3 py-4"
      role="navigation"
    >
      <div className="px-2">
        <h2 className="text-neutral text-sm font-semibold">지원자</h2>
        <p className="text-neutralMuted mt-1 text-xs">{`${completedCount}/${items.length}명 완료`}</p>
      </div>
      <Divider className="my-3" />
      {items.length === 0 ? (
        <p className="text-neutralMuted px-2 text-sm">지원자가 없어요.</p>
      ) : (
        <div
          aria-label="지원자 목록"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto"
          role="list"
        >
          {items.map((item) => (
            <div key={item.id} role="listitem">
              <Link
                aria-current={item.isCurrent ? 'page' : undefined}
                className={clsx(
                  'focus-visible:ring-violet600 flex min-w-0 items-center gap-1 rounded-lg px-2 py-2 text-sm outline-none focus-visible:ring-2',
                  item.isCurrent
                    ? 'bg-violet50 text-violet700 font-semibold'
                    : 'text-neutral hover:bg-neutral50 focus-visible:bg-neutral50',
                )}
                {...item.linkOptions}
              >
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                {item.isCompleted && <span className="shrink-0 text-xs">완료</span>}
              </Link>
            </div>
          ))}
        </div>
      )}
    </Paper>
  );
};
