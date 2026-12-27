import { createLazyFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffectOnce } from '@yourssu-inhouse/inhouse-react/hooks';
import { Button, useTheme, useToast } from '@yourssu-inhouse/interior';
import { images } from '@yourssu-inhouse/resources';
import { FcGoogle } from 'react-icons/fc';

import { AdaptiveLogo } from '@/components';
import { PrivacyPolicyLink } from '@/components/PrivacyPolicyLink';
import { config } from '@/config';

import type { LoginError } from './loginError';

const Signin = () => {
  const { theme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const { error }: { error?: LoginError } = Route.useSearch();

  useEffectOnce(() => {
    if (!error) {
      return;
    }
    toast.error(loginErrorMessages[error]);
    navigate({ to: '/signin', replace: true, search: {} });
  });

  const login = () => window.location.assign(config.googleOAuthURL);

  return (
    <div className="bg-lightBackground flex min-h-full items-center justify-center px-6 py-10 lg:px-8">
      <div className="flex max-w-full flex-col items-center gap-8 lg:flex-row lg:gap-20">
        <div className="flex flex-col gap-8">
          <AdaptiveLogo className="h-5" />
          <h2 className="text-2xl leading-[1.6] font-semibold">
            유어슈 인하우스 이용을 위해
            <br />
            구글 로그인이 필요해요
          </h2>
          <span className="text-neutralMuted font-medium break-keep">
            원활한 서비스 이용을 위해 모든 액세스 항목을 선택해주세요.
          </span>
          <div className="flex flex-col gap-3">
            <Button onClick={login} size="lg" variant="secondary">
              <div className="flex items-center justify-center gap-2">
                <FcGoogle className="text-xl" />
                <div>로그인</div>
              </div>
            </Button>
            <PrivacyPolicyLink className="text-neutralMuted self-center text-sm underline underline-offset-4" />
          </div>
        </div>
        <div className="w-full max-w-100 lg:w-100">
          <img
            alt="구글 계정 액세스 항목 모두 선택 이미지"
            className="rounded-2xl"
            src={guideAssets[theme]}
          />
        </div>
      </div>
    </div>
  );
};

const loginErrorMessages: Record<LoginError, string> = {
  email_conflict: '이미 다른 방식으로 가입된 이메일이에요. 운영진에게 문의해주세요.',
  login_failed: '로그인하지 못했어요. 다시 시도해주세요.',
  not_member: '등록되지 않은 계정이에요. 운영진에게 문의해주세요.',
};

const guideAssets = {
  dark: images.loginGuideDark,
  light: images.loginGuideLight,
} as const;

export const Route = createLazyFileRoute('/signin/')({
  component: Signin,
});
