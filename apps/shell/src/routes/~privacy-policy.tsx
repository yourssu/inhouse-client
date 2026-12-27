import { createFileRoute } from '@tanstack/react-router';
import { PageLayout } from '@yourssu-inhouse/exterior/layout';
import { Divider, InlineButton, useTheme } from '@yourssu-inhouse/interior';
import { images } from '@yourssu-inhouse/resources';
import {
  FcBusinessContact,
  FcCalendar,
  FcClock,
  FcConferenceCall,
  FcDataProtection,
  FcFeedback,
  FcShare,
  FcSupport,
} from 'react-icons/fc';

const tableOfContents = [
  { icon: FcBusinessContact, id: 'recruiting', label: '지원자 정보' },
  { icon: FcConferenceCall, id: 'members', label: '멤버·평가자 정보' },
  { icon: FcFeedback, id: 'gmail', label: 'Gmail 연동 및 발송' },
  { icon: FcClock, id: 'retention', label: '보유 기간과 파기' },
  { icon: FcShare, id: 'sharing', label: '제공·위탁·국외 이전' },
  { icon: FcDataProtection, id: 'security', label: '보호조치 및 이용기록' },
  { icon: FcSupport, id: 'rights', label: '권리 행사와 문의' },
  { icon: FcCalendar, id: 'updates', label: '시행일과 변경 안내' },
];

const PrivacyPolicy = () => {
  const { theme } = useTheme();
  const logo = theme === 'dark' ? images.scouterLogoDark : images.scouterLogoLight;

  return (
    <div className="privacy-policy wrap-anywhere break-keep min-[761px]:flex" id="top">
      <a
        className="focus:bg-background sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-10 focus:p-3"
        href="#main"
      >
        본문으로 건너뛰기
      </a>
      <aside className="border-greyOpacity100 border-b px-3 py-5 min-[761px]:sticky min-[761px]:top-0 min-[761px]:h-dvh min-[761px]:w-64 min-[761px]:shrink-0 min-[761px]:overflow-y-auto min-[761px]:border-r min-[761px]:border-b-0 min-[761px]:py-7 print:hidden">
        <a
          aria-label="스카우터 개인정보 처리방침 상단"
          className="mb-5 ml-1 block w-fit min-[761px]:mb-7"
          href="#top"
        >
          <img alt="SCOUTER" className="h-5" src={logo} />
        </a>
        <nav aria-label="개인정보 처리방침 목차">
          <ol className="grid grid-cols-2 gap-1.5 min-[761px]:grid-cols-1">
            {tableOfContents.map(({ icon: Icon, id, label }) => (
              <li key={id}>
                <InlineButton
                  asChild
                  className="text-neutralMuted flex min-h-9 w-full items-center gap-2 px-2 py-1 text-sm font-medium min-[761px]:px-3"
                >
                  <a href={`#${id}`}>
                    <Icon aria-hidden className="hidden size-5 shrink-0 min-[761px]:block" />
                    {label}
                  </a>
                </InlineButton>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <main className="min-w-0 flex-1" id="main" tabIndex={-1}>
        <PageLayout.Content maxWidth={1080} title="개인정보 처리방침">
          <p className="text-neutralMuted -mt-3 mb-7 leading-6">
            유어슈가 리크루팅 운영 서비스 스카우터에서 지원자와 리크루팅 담당자의 개인정보를
            처리하는 방식과 권리 행사 방법을 안내합니다.
          </p>
          <article
            aria-label="스카우터 개인정보 처리방침 본문"
            className="text-neutralMuted [&_strong]:text-neutral [&_a]:text-neutral bg-lightBackground text-15 min-w-0 rounded-xl p-5 leading-7 md:p-8 [&_a]:underline [&_a]:underline-offset-4"
          >
            <section className="scroll-mt-6 space-y-4" id="recruiting">
              <h2 className="text-neutral text-lg font-semibold">1. 지원자 개인정보의 처리</h2>
              <p>
                스카우터는 지원서를 접수·관리하고, 전형을 평가하며, 면접 일정과 전형 결과를
                지원자에게 안내하기 위해 아래 정보를 처리합니다.
              </p>
              <dl className={dataListClassName}>
                <div>
                  <dt>모집 폼에서 받는 기본 정보</dt>
                  <dd>
                    이름, 이메일 주소, 전화번호, 학번, 학년, 학과, 출생년도. 지원 접수, 지원자 식별,
                    모집 자격 확인과 전형 안내에 이용합니다.
                  </dd>
                </div>
                <div>
                  <dt>지원서와 전형 자료</dt>
                  <dd>
                    지원 파트, 모집 학기, 접수 시각 등 지원 기록. 지원서 응답, 과제, 포트폴리오
                    링크나 첨부 자료를 별도로 받는 전형에서는 해당 자료를 심사에 이용합니다.
                  </dd>
                </div>
                <div>
                  <dt>면접 일정 조율</dt>
                  <dd>
                    지원자가 제출한 면접 가능 시간과 배정된 면접 일시. 제출 내용과 확정 일정은 면접
                    일정 배정 및 안내에 이용합니다.
                  </dd>
                </div>
                <div>
                  <dt>평가 및 결과 결정</dt>
                  <dd>
                    서류·면접 평가 점수, 총평, 댓글 및 면접 참고 메모, 평가자 기록, 전형 상태와
                    합격·불합격 결과. 해당 전형의 심사와 결과 안내에 이용합니다.
                  </dd>
                </div>
              </dl>
              <p>
                지원서 정보는 모집 폼에서 접수하거나 리크루팅 담당자가 스카우터에 등록합니다. 평가와
                전형 결과는 담당자가 전형 중 기록합니다. 지원자 정보에 대한 접근은 담당 파트와
                역할에 따라 제한합니다.
              </p>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="members">
              <h2 className="text-neutral text-lg font-semibold">2. 멤버·평가자 개인정보의 처리</h2>
              <p>
                유어슈 멤버의 계정을 확인하고 전형 업무의 접근권한을 부여하기 위해 계정 식별자,
                이름, 닉네임, 이메일 주소, 프로필 이미지, 소속 파트, 역할 및 활동 상태를 처리합니다.
                평가와 면접 운영 과정에서는 평가자 식별 정보와 본인이 작성한 점수·총평·댓글·메모,
                제출 시각을 관련 전형 기록과 함께 관리합니다.
              </p>
              <p>
                Google 계정을 사용하는 경우 로그인과 허용된 기능 제공에 필요한 계정 식별 정보와 인증
                정보를 처리합니다. Gmail 연결을 해제하거나 발송 권한을 철회하는 방법은 아래에서
                확인할 수 있습니다.
              </p>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="gmail">
              <h2 className="text-neutral text-lg font-semibold">
                3. Google Gmail 연동 및 메일 발송
              </h2>
              <p>
                리크루팅 담당 멤버가 본인의 Gmail 계정을 연결하고 Google에서 발송을 허용하면,
                스카우터는 연결된 주소로 지원자 안내 메일을 즉시 또는 예약 발송합니다. 스카우터가
                Gmail 기능에 사용하는 권한은 메일 발송이며, 해당 권한으로 받은편지함을 열람하지
                않습니다.
              </p>
              <ul>
                <li>
                  <strong>처리 정보</strong> — 연결된 Gmail 주소와 Google이 발급한 인증 토큰은 계정
                  확인과 허용된 발송을 실행하는 데 사용합니다. 발송을 위해 수신
                  주소·제목·본문·첨부와 발송 또는 예약 이력도 처리합니다.
                </li>
                <li>
                  <strong>메일 전송</strong> — Gmail을 통해 지정된 수신자에게 메일을 전달합니다.
                  수신자는 발신자로 표시되는 담당자의 이메일 주소를 볼 수 있습니다. 발송한 메일은
                  연결한 Gmail의 보낸편지함에도 보관될 수 있습니다.
                </li>
                <li>
                  <strong>권한 철회</strong> —{' '}
                  <a href="https://myaccount.google.com/connections">
                    Google 계정의 서드 파티 연결 관리
                  </a>
                  에서 스카우터의 발송 권한을 철회할 수 있습니다. 철회 후 해당 계정으로 다시
                  발송하려면 Google의 권한 허용이 필요합니다. 스카우터에 저장된 메일 기록의 삭제는
                  아래 문의처에서 요청할 수 있습니다.
                </li>
              </ul>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="retention">
              <h2 className="text-neutral text-lg font-semibold">4. 보유 기간과 파기</h2>
              <dl className={dataListClassName}>
                <div>
                  <dt>지원자 정보 및 전형 기록</dt>
                  <dd>
                    지원서, 면접 일정, 평가 및 합불 결과 등 지원자 정보와 전형 기록은{' '}
                    <strong>해당 전형 종료일부터 3년</strong>간 스카우터에 보관합니다. 안내 메일에
                    포함된 정보와 발송 이력에는 아래 메일 보유 기간이 적용됩니다.
                  </dd>
                </div>
                <div>
                  <dt>멤버 계정 및 평가자 기록</dt>
                  <dd>
                    멤버 계정과 역할 정보는 서비스 이용 및 접근권한 관리에 필요한 기간 동안
                    보관합니다. 지원자 평가에 포함된 평가자 기록에는 해당 전형 기록의 보유 기간을
                    적용합니다.
                  </dd>
                </div>
                <div>
                  <dt>Gmail 발송 관련 정보</dt>
                  <dd>
                    메일의 발신·수신 주소, 제목·본문·첨부와 예약·발송 이력은{' '}
                    <strong>발송일 또는 예약 처리 완료일(취소·최종 실패 포함)부터 5년</strong>간
                    스카우터에 보관합니다. Gmail 연결을 해제하거나 담당자의 권한이 종료된 뒤에도
                    해당 기록은 보유 기간까지 유지됩니다. 이 기간은 스카우터가 보관하는 기록에
                    적용됩니다.
                  </dd>
                </div>
                <div>
                  <dt>Google OAuth 인증 토큰</dt>
                  <dd>
                    Gmail 연결 해제 또는 담당자의 발송 권한 종료 등으로 Google 계정에 대한 접근이 더
                    이상 필요하지 않게 되면, 관련 OAuth 토큰을 철회하고 스카우터 시스템에서 영구
                    삭제합니다. 기존 예약·발송 기록은 위의 메일 보유 기준을 적용합니다.
                  </dd>
                </div>
              </dl>
              <p>
                보유 기간이 지나거나 개인정보가 불필요해진 경우 관계 법령에 따라 계속 보존해야 하는
                정보를 제외하고 지체 없이 파기합니다. 법령에 따라 보존이 필요한 기록은 해당 근거에
                따른 기간 동안 보관합니다.
              </p>
              <p>
                파기 대상은 전자기록과 그에 연결된 첨부 등입니다. 삭제가 필요한 정보의 범위와 처리
                결과는 아래 문의처를 통해 확인할 수 있습니다.
              </p>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="sharing">
              <h2 className="text-neutral text-lg font-semibold">
                5. 개인정보의 제공·처리위탁·국외 이전
              </h2>
              <p>
                스카우터 자체 운영 환경의 데이터 저장 위치는 대한민국 서울특별시 동작구 상도로
                369(숭실대학교)입니다.
              </p>
              <p>스카우터 운영에 이용하는 외부 서비스와 처리 목적은 다음과 같습니다.</p>
              <dl className={dataListClassName}>
                <div>
                  <dt>Google Gmail · 메일 전송</dt>
                  <dd>
                    지원자에게 안내 메일을 보내는 데 필요한 발신·수신 주소, 제목, 본문 및 첨부
                    자료를 처리합니다.
                  </dd>
                </div>
                <div>
                  <dt>서버 및 파일 저장 서비스 · 서비스 운영</dt>
                  <dd>
                    지원자·멤버 및 전형 기록을 보관하고, 첨부파일을 저장하거나 조회하는 데
                    이용합니다.
                  </dd>
                </div>
                <div>
                  <dt>Mixpanel · 이용 분석</dt>
                  <dd>
                    분석 기능을 사용하는 환경에서 페이지 방문, 기능 사용 등 서비스 이용 정보를
                    처리합니다.
                  </dd>
                </div>
              </dl>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="security">
              <h2 className="text-neutral text-lg font-semibold">
                6. 개인정보 보호조치 및 이용기록
              </h2>
              <h3 className="text-neutral font-semibold">접근권한과 안전조치</h3>
              <p>
                전형 업무에 필요한 범위에서 로그인한 계정의 역할과 담당 파트를 기준으로 지원자 조회
                권한을 관리합니다.
              </p>
              <h3 className="text-neutral font-semibold">서비스 이용기록 및 사용자 행동 데이터</h3>
              <p>
                스카우터는 서비스 이용 현황을 파악하고 기능을 개선하기 위해, 분석 기능이 활성화된
                환경에서 Mixpanel을 이용해 페이지 방문, 기능 사용 등 사용자 행동 데이터와 이에
                연결되는 멤버 계정 정보 및 전형 관련 식별·상태 정보를 처리합니다. 분석에 필요한 식별
                정보는 브라우저 저장소에 저장될 수 있습니다.
              </p>
              <p>
                이용 화면 재생 기능을 사용하는 경우, 화면에 표시되는 지원자의 개인정보는 가림
                처리합니다.
              </p>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="rights">
              <h2 className="text-neutral text-lg font-semibold">7. 개인정보에 관한 권리와 문의</h2>
              <p>
                지원자와 멤버는 아래 문의처에 개인정보의 열람·정정·삭제·처리정지 또는 동의 철회를
                요청할 수 있습니다. 이메일에 요청 사항과 해당 모집 시기 또는 지원 파트를 적어
                주세요. 본인 또는 적법한 대리인 여부를 확인한 뒤 관련 법령에 따라 처리하고 결과를
                안내합니다.
              </p>
              <dl className={dataListClassName}>
                <div>
                  <dt>개인정보 처리 주체</dt>
                  <dd>유어슈</dd>
                </div>
                <div>
                  <dt>개인정보 문의 및 권리 행사 접수</dt>
                  <dd>
                    담당자 Ori · <a href="mailto:ori.urssu@gmail.com">ori.urssu@gmail.com</a>
                  </dd>
                </div>
              </dl>
            </section>
            <Divider className="my-7" />
            <section className="scroll-mt-6 space-y-4" id="updates">
              <h2 className="text-neutral text-lg font-semibold">8. 시행일 및 변경 안내</h2>
              <p>이 방침의 변경 사항과 시행일은 스카우터의 공개 안내 페이지를 통해 알립니다.</p>
              <p>
                게시일 및 시행일 <time dateTime="2027-01-01">2027년 1월 1일</time>
              </p>
            </section>
          </article>
          <footer className="text-neutralSubtle mt-5 flex items-center justify-between text-sm">
            <span>YOURSSU SCOUTER</span>
            <InlineButton asChild>
              <a href="#top">맨 위로</a>
            </InlineButton>
          </footer>
        </PageLayout.Content>
      </main>
    </div>
  );
};

export const Route = createFileRoute('/privacy-policy')({
  head: () => ({ meta: [{ title: '개인정보 처리방침 | YOURSSU SCOUTER' }] }),
  component: PrivacyPolicy,
});

const dataListClassName =
  'bg-greyOpacity50 [&_dt]:text-neutral space-y-4 rounded-lg p-4 [&_dt]:mb-1 [&_dt]:font-semibold';
