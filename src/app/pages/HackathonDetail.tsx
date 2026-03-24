import { useParams, Link } from 'react-router';
import { useState, useEffect } from 'react';
import { 
  getHackathonDetail, 
  getLeaderboard, 
  getTeams, 
  getTeamInvites, 
  updateTeamInviteStatus, 
  createTeamInvite,
  getMyTeams,
  addMyTeam,
  removeMyTeam,
  getTeamMembers,
  addTeamMember,
  removeTeamMember,
  getSubmissions,
  addSubmission,
  deleteSubmission,
  type Submission
} from '../data';
import { formatDate, formatCurrency, getStatusText, formatDateShort } from '../utils';
import { 
  Calendar, 
  Trophy, 
  Users, 
  FileText, 
  Award,
  ExternalLink,
  AlertCircle,
  Clock,
  Target,
  Upload,
  List,
  Download,
  Database,
  UserPlus,
  UserCheck,
  UserX,
  X,
  CheckCircle,
  XCircle,
  Crown,
  LogOut,
  Trash2
} from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Dialog from '@radix-ui/react-dialog';
import { MyTeamCard } from '../components/MyTeamCard';

export function HackathonDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [activeTab, setActiveTab] = useState('overview');
  const [showTeamGuide, setShowTeamGuide] = useState(false);
  const [submitNotes, setSubmitNotes] = useState('');
  const [submitFile, setSubmitFile] = useState<File | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [teamInvites, setTeamInvites] = useState<ReturnType<typeof getTeamInvites>>([]);
  const [inviteStatusMap, setInviteStatusMap] = useState<{ [key: string]: 'pending' | 'accepted' | 'rejected' }>({});
  const [myTeam, setMyTeam] = useState<ReturnType<typeof getMyTeams>[0] | null>(null);
  const [teamMembers, setTeamMembers] = useState<ReturnType<typeof getTeamMembers>>([]);

  const detail = slug ? getHackathonDetail(slug) : undefined;
  const leaderboard = slug ? getLeaderboard(slug) : undefined;
  const teams = slug ? getTeams(slug) : [];

  useEffect(() => {
    if (!slug || !detail) return;

    // 제출 이력 로드
    setSubmissions(getSubmissions(slug));

    // 내 팀 정보 로드
    const myTeams = getMyTeams(slug);
    if (myTeams.length > 0) {
      setMyTeam(myTeams[0]);
      const members = getTeamMembers(myTeams[0].teamCode);
      setTeamMembers(members);
    }

    // 팀 초대 데이터 로드
    const invites = getTeamInvites(slug);
    
    // 샘플 초대 데이터가 없으면 추가
    if (invites.length === 0) {
      const sampleInvites: typeof invites = [
        {
          inviteId: 'INV-001',
          teamCode: 'T-001',
          teamName: 'AI 챔피언스',
          hackathonSlug: slug,
          hackathonTitle: detail.title,
          invitedBy: '팀장',
          invitedUser: 'current-user',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        {
          inviteId: 'INV-002',
          teamCode: 'T-002',
          teamName: '데이터 마스터즈',
          hackathonSlug: slug,
          hackathonTitle: detail.title,
          invitedBy: '팀장',
          invitedUser: 'current-user',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        {
          inviteId: 'INV-003',
          teamCode: 'T-003',
          teamName: '코딩 워리어즈',
          hackathonSlug: slug,
          hackathonTitle: detail.title,
          invitedBy: '팀장',
          invitedUser: 'current-user',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
      ];
      
      sampleInvites.forEach(invite => createTeamInvite(invite));
      setTeamInvites(sampleInvites);
      
      // 초기 상태 맵 설정
      const initialStatusMap: typeof inviteStatusMap = {};
      sampleInvites.forEach(invite => {
        initialStatusMap[invite.inviteId] = invite.status;
      });
      setInviteStatusMap(initialStatusMap);
    } else {
      setTeamInvites(invites);
      
      // 기존 상태 맵 설정
      const statusMap: typeof inviteStatusMap = {};
      invites.forEach(invite => {
        statusMap[invite.inviteId] = invite.status;
      });
      setInviteStatusMap(statusMap);
    }
  }, [slug, detail?.title]);

  if (!slug) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">해커톤을 찾을 수 없습니다.</p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
        <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">해커톤 정보를 찾을 수 없습니다.</p>
        <Link to="/" className="text-indigo-600 hover:underline mt-4 inline-block">
          목록으로 돌아가기
        </Link>
      </div>
    );
  }

  const handleInviteResponse = (inviteId: string, status: 'accepted' | 'rejected') => {
    updateTeamInviteStatus(inviteId, status);
    setInviteStatusMap(prev => ({ ...prev, [inviteId]: status }));
    
    // 승낙한 경우 자동으로 팀에 가입
    if (status === 'accepted') {
      const invite = teamInvites.find(i => i.inviteId === inviteId);
      if (invite) {
        // 내 팀 정보 추가
        addMyTeam({
          hackathonSlug: slug,
          teamCode: invite.teamCode,
          teamName: invite.teamName,
          role: 'member',
          joinedAt: new Date().toISOString()
        });
        
        // 팀원으로 추가
        addTeamMember({
          userId: 'current-user',
          username: '나 (현재 사용자)',
          teamCode: invite.teamCode,
          role: 'member',
          skills: ['Python', 'Machine Learning'],
          joinedAt: new Date().toISOString()
        });
        
        // 팀 정보 다시 로드
        const teams = getMyTeams(slug);
        if (teams.length > 0) {
          setMyTeam(teams[0]);
          const members = getTeamMembers(teams[0].teamCode);
          setTeamMembers(members);
        }
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{detail.title}</h1>
            <p className="text-gray-600 text-lg">{detail.sections.overview.summary}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="w-4 h-4" />
            <span>
              {detail.sections.overview.teamPolicy.allowSolo ? '개인/팀 참가' : '팀 참가'} 
              (최대 {detail.sections.overview.teamPolicy.maxTeamSize}명)
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Target className="w-4 h-4" />
            <span>평가 지표: {detail.sections.eval.metricName}</span>
          </div>
          {detail.sections.schedule && detail.sections.schedule.milestones.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>
                대회 기간: {formatDateShort(detail.sections.schedule.milestones[0].at)} ~ {formatDateShort(detail.sections.schedule.milestones[detail.sections.schedule.milestones.length - 1].at)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
        <Tabs.List className="bg-white border border-gray-200 rounded-lg p-1 mb-6 flex gap-1 overflow-x-auto">
          <Tabs.Trigger
            value="overview"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            개요
          </Tabs.Trigger>
          <Tabs.Trigger
            value="schedule"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            일정
          </Tabs.Trigger>
          <Tabs.Trigger
            value="eval"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            평가방식
          </Tabs.Trigger>
          <Tabs.Trigger
            value="prize"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            상금
          </Tabs.Trigger>
          <Tabs.Trigger
            value="leaderboard"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            리더보드
          </Tabs.Trigger>
          <Tabs.Trigger
            value="teams"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            팀 모집
          </Tabs.Trigger>
          {myTeam && (
            <Tabs.Trigger
              value="myteam"
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
            >
              내 팀
            </Tabs.Trigger>
          )}
          <Tabs.Trigger
            value="submit"
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
          >
            제출
          </Tabs.Trigger>
          {detail.sections.dataset && (
            <Tabs.Trigger
              value="dataset"
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 text-gray-600 hover:text-gray-900 whitespace-nowrap"
            >
              데이터
            </Tabs.Trigger>
          )}
        </Tabs.List>

        {/* Overview Tab */}
        <Tabs.Content value="overview" className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              공지사항
            </h2>
            <ul className="space-y-2">
              {detail.sections.info.notice.map((notice, index) => (
                <li key={index} className="flex items-start gap-2 text-gray-700">
                  <span className="text-indigo-600 mt-1">•</span>
                  <span>{notice}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              참고 자료
            </h2>
            <div className="flex flex-col gap-3">
              <a
                href={detail.sections.info.links.rules}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-indigo-600 hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                <span>대회 규정</span>
              </a>
              <a
                href={detail.sections.info.links.faq}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-indigo-600 hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                <span>FAQ</span>
              </a>
            </div>
          </div>
        </Tabs.Content>

        {/* Schedule Tab */}
        <Tabs.Content value="schedule">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              주요 일정
            </h2>
            <div className="space-y-4">
              {detail.sections.schedule.milestones.map((milestone, index) => (
                <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0">
                  <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{milestone.name}</h3>
                    <p className="text-sm text-gray-600">{formatDate(milestone.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Tabs.Content>

        {/* Evaluation Tab */}
        <Tabs.Content value="eval">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              평가 방식
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">평가 지표</h3>
                <p className="text-gray-700">{detail.sections.eval.metricName}: {detail.sections.eval.description}</p>
              </div>

              {detail.sections.eval.scoreDisplay && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">점수 구성</h3>
                  <div className="space-y-2">
                    {detail.sections.eval.scoreDisplay.breakdown.map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <span className="text-gray-700">{item.label}</span>
                        <span className="font-semibold text-indigo-600">{item.weightPercent}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detail.sections.eval.limits && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">제출 제한</h3>
                  <ul className="space-y-2 text-gray-700">
                    {detail.sections.eval.limits.maxSubmissionsPerDay && (
                      <li>• 일일 최대 제출 횟수: {detail.sections.eval.limits.maxSubmissionsPerDay}회</li>
                    )}
                    {detail.sections.eval.limits.maxRuntimeSec && (
                      <li>• 최대 실행 시간: {detail.sections.eval.limits.maxRuntimeSec}초</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </Tabs.Content>

        {/* Prize Tab */}
        <Tabs.Content value="prize">
          {detail.sections.prize && detail.sections.prize.items && detail.sections.prize.items.length > 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Award className="w-5 h-5" />
                시상 내역
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {detail.sections.prize.items.map((prize, index) => (
                  <div
                    key={index}
                    className={`p-6 rounded-lg text-center ${
                      index === 0
                        ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300'
                        : index === 1
                        ? 'bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-300'
                        : 'bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-300'
                    }`}
                  >
                    <div className="text-3xl mb-2">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2">{prize.place}</h3>
                    <p className="text-2xl font-bold text-indigo-600">
                      {formatCurrency(prize.amountKRW)}원
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">비상금 대회</h3>
              <p className="text-gray-600">
                이 대회는 상금이 제공되지 않는 비상금 대회입니다.
              </p>
            </div>
          )}
        </Tabs.Content>

        {/* Leaderboard Tab */}
        <Tabs.Content value="leaderboard">
          <div className="space-y-6">
            {/* 검수 기간 안내 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                검수 기간 안내
              </h3>
              <p className="text-sm text-blue-800">
                검수 기간은 해커톤 설정에 따라 달라집니다. 
                {detail.sections.eval.scoreDisplay && detail.sections.eval.scoreDisplay.breakdown.some(b => b.key === 'judge') 
                  ? ' 심사위원 평가가 포함되어 있어 검수 기간이 필요합니다.'
                  : ' 자동 채점 방식이므로 즉시 점수가 반영됩니다.'}
              </p>
              {detail.sections.schedule?.milestones && (
                <p className="text-sm text-blue-800 mt-2">
                  • 최종 결과 발표: {formatDate(detail.sections.schedule.milestones[detail.sections.schedule.milestones.length - 1].at)}
                </p>
              )}
            </div>

            {/* 리더보드 테이블 */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  리더보드
                </h2>
                {leaderboard && (
                  <p className="text-sm text-gray-500 mt-2">
                    최종 업데이트: {formatDate(leaderboard.updatedAt)}
                  </p>
                )}
                <p className="text-sm text-gray-600 mt-2">
                  {detail.sections.leaderboard.note}
                </p>
              </div>

              {leaderboard && leaderboard.entries.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          순위
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          팀명
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          점수
                        </th>
                        {leaderboard.entries[0]?.scoreBreakdown && (
                          <>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              참가자
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              심사위원
                            </th>
                          </>
                        )}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          제출 시간
                        </th>
                        {leaderboard.entries[0]?.artifacts && (
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            제출물
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {leaderboard.entries.map((entry) => (
                        <tr key={entry.rank} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {entry.rank <= 3 ? (
                                <span className="text-2xl">
                                  {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'}
                                </span>
                              ) : (
                                <span className="font-medium text-gray-900">{entry.rank}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-medium text-gray-900">{entry.teamName}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-bold text-indigo-600">{entry.score.toFixed(2)}</span>
                          </td>
                          {entry.scoreBreakdown && (
                            <>
                              <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                                {entry.scoreBreakdown.participant}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                                {entry.scoreBreakdown.judge}
                              </td>
                            </>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDateShort(entry.submittedAt)}
                          </td>
                          {entry.artifacts && (
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex gap-2">
                                {entry.artifacts.webUrl && (
                                  <a
                                    href={entry.artifacts.webUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 hover:underline text-sm"
                                  >
                                    Web
                                  </a>
                                )}
                                {entry.artifacts.pdfUrl && (
                                  <a
                                    href={entry.artifacts.pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 hover:underline text-sm"
                                  >
                                    PDF
                                  </a>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                      {/* 미제출 참가자 샘플 */}
                      <tr className="hover:bg-gray-50 bg-gray-50/50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-medium text-gray-400">-</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-medium text-gray-500">코드 익스플로러</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">미제출</span>
                        </td>
                        {leaderboard.entries[0]?.scoreBreakdown && (
                          <>
                            <td className="px-6 py-4 whitespace-nowrap text-gray-400">-</td>
                            <td className="px-6 py-4 whitespace-nowrap text-gray-400">-</td>
                          </>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">-</td>
                        {leaderboard.entries[0]?.artifacts && (
                          <td className="px-6 py-4 whitespace-nowrap text-gray-400">-</td>
                        )}
                      </tr>
                      <tr className="hover:bg-gray-50 bg-gray-50/50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-medium text-gray-400">-</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-medium text-gray-500">알고리즘 마스터</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">미제출</span>
                        </td>
                        {leaderboard.entries[0]?.scoreBreakdown && (
                          <>
                            <td className="px-6 py-4 whitespace-nowrap text-gray-400">-</td>
                            <td className="px-6 py-4 whitespace-nowrap text-gray-400">-</td>
                          </>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">-</td>
                        {leaderboard.entries[0]?.artifacts && (
                          <td className="px-6 py-4 whitespace-nowrap text-gray-400">-</td>
                        )}
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-gray-500">
                  <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p>아직 제출된 결과가 없습니다.</p>
                </div>
              )}
            </div>
          </div>
        </Tabs.Content>

        {/* Teams Tab */}
        <Tabs.Content value="teams">
          <div className="space-y-6">
            {/* 내 팀 정보 */}
            <MyTeamCard hackathonSlug={slug} />

            {/* 팀 구성 섹션 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  이 해커톤 팀 구성
                </h2>
                <button
                  onClick={() => setShowTeamGuide(!showTeamGuide)}
                  className="px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                >
                  {showTeamGuide ? '유의사항 숨기기' : '유의사항 보기'}
                </button>
              </div>

              {showTeamGuide && (
                <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    팀 구성 유의사항
                  </h3>
                  <ul className="space-y-1 text-sm text-amber-800">
                    <li>• 팀 구성 시 유의사항 팝업이 있으면 좋겠다</li>
                    <li>• 초대를 승낙하면 해당 팀에 자동으로 참가됩니다</li>
                    <li>• 거절한 초대는 다시 복구할 수 없습니다</li>
                    <li>• 한 번에 하나의 팀에만 속할 수 있습니다</li>
                  </ul>
                </div>
              )}

              <div className="space-y-3">
                {/* 대기 중인 팀 초대만 표시 */}
                {teamInvites
                  .filter((invite) => !inviteStatusMap[invite.inviteId] || inviteStatusMap[invite.inviteId] === 'pending')
                  .map((invite) => (
                  <div
                    key={invite.teamName}
                    className="p-4 border border-gray-200 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <h3 className="font-semibold text-gray-900">{invite.teamName}</h3>
                      <p className="text-sm text-gray-600 mt-1">팀 초대가 도착했습니다</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleInviteResponse(invite.inviteId, 'accepted')}
                        className="inline-flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        <CheckCircle className="w-4 h-4" />
                        승낙
                      </button>
                      <button
                        onClick={() => handleInviteResponse(invite.inviteId, 'rejected')}
                        className="inline-flex items-center gap-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
                      >
                        <XCircle className="w-4 h-4" />
                        거절
                      </button>
                    </div>
                  </div>
                ))}
                {teamInvites.every((invite) => inviteStatusMap[invite.inviteId] === 'accepted' || inviteStatusMap[invite.inviteId] === 'rejected') && (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    대기 중인 팀 초대가 없습니다.
                  </div>
                )}
              </div>
            </div>

            {/* 팀 모집 리스트 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  팀 모집 ({teams.length})
                </h2>
                <Link
                  to={`/camp?hackathon=${slug}`}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
                >
                  전체 보기
                </Link>
              </div>

              {teams.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teams.slice(0, 4).map((team) => (
                    <div
                      key={team.teamCode}
                      className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{team.name}</h3>
                        {team.isOpen ? (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">모집중</span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">모집완료</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{team.intro}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>팀원 {team.memberCount}명</span>
                        {team.lookingFor.length > 0 && (
                          <span>모집: {team.lookingFor.join(', ')}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p>현재 모집중인 팀이 없습니다.</p>
                </div>
              )}
            </div>
          </div>
        </Tabs.Content>

        {/* My Team Tab */}
        {myTeam && (
          <Tabs.Content value="myteam">
            <div className="space-y-6">
              {/* 내 팀 정보 */}
              <MyTeamCard hackathonSlug={slug} />

              {/* 팀 구성 섹션 */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <UserPlus className="w-5 h-5" />
                    이 해커톤 팀 구성
                  </h2>
                  <button
                    onClick={() => setShowTeamGuide(!showTeamGuide)}
                    className="px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                  >
                    {showTeamGuide ? '유의사항 숨기기' : '유의사항 보기'}
                  </button>
                </div>

                {showTeamGuide && (
                  <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      팀 구성 유의사항
                    </h3>
                    <ul className="space-y-1 text-sm text-amber-800">
                      <li>• 팀 구성 시 유의사항 팝업이 있으면 좋겠다</li>
                      <li>• 초대를 승낙하면 해당 팀에 자동으로 참가됩니다</li>
                      <li>• 거절한 초대는 다시 복구할 수 없습니다</li>
                      <li>• 한 번에 하나의 팀에만 속할 수 있습니다</li>
                    </ul>
                  </div>
                )}

                <div className="space-y-3">
                  {/* 대기 중인 팀 초대만 표시 */}
                  {teamInvites
                    .filter((invite) => !inviteStatusMap[invite.inviteId] || inviteStatusMap[invite.inviteId] === 'pending')
                    .map((invite) => (
                    <div
                      key={invite.teamName}
                      className="p-4 border border-gray-200 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-900">{invite.teamName}</h3>
                        <p className="text-sm text-gray-600 mt-1">팀 초대가 도착했습니다</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleInviteResponse(invite.inviteId, 'accepted')}
                          className="inline-flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                        >
                          <CheckCircle className="w-4 h-4" />
                          승낙
                        </button>
                        <button
                          onClick={() => handleInviteResponse(invite.inviteId, 'rejected')}
                          className="inline-flex items-center gap-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
                        >
                          <XCircle className="w-4 h-4" />
                          거절
                        </button>
                      </div>
                    </div>
                  ))}
                  {teamInvites.every((invite) => inviteStatusMap[invite.inviteId] === 'accepted' || inviteStatusMap[invite.inviteId] === 'rejected') && (
                    <div className="text-center py-6 text-gray-500 text-sm">
                      대기 중인 팀 초대가 없습니다.
                    </div>
                  )}
                </div>
              </div>

              {/* 팀 모집 리스트 */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    팀 모집 ({teams.length})
                  </h2>
                  <Link
                    to={`/camp?hackathon=${slug}`}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
                  >
                    전체 보기
                  </Link>
                </div>

                {teams.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {teams.slice(0, 4).map((team) => (
                      <div
                        key={team.teamCode}
                        className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{team.name}</h3>
                          {team.isOpen ? (
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">모집중</span>
                          ) : (
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">모집완료</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{team.intro}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>팀원 {team.memberCount}명</span>
                          {team.lookingFor.length > 0 && (
                            <span>모집: {team.lookingFor.join(', ')}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p>현재 모집중인 팀이 없습니다.</p>
                  </div>
                )}
              </div>
            </div>
          </Tabs.Content>
        )}

        {/* Submit Tab */}
        <Tabs.Content value="submit">
          <div className="space-y-6">
            {/* 제출 가이드 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                제출 가이드
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">제출 유형</h3>
                  <div className="flex flex-wrap gap-2">
                    {detail.sections.submit.allowedArtifactTypes.map((type) => (
                      <span key={type} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm">
                        {type.toUpperCase()}
                      </span>
                    ))}
                  </div>
                </div>

                {detail.sections.submit.submissionItems && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">제출 항목</h3>
                    <div className="space-y-3">
                      {detail.sections.submit.submissionItems.map((item) => (
                        <div key={item.key} className="p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-1">{item.title}</h4>
                          <p className="text-sm text-gray-600">형식: {item.format}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <List className="w-4 h-4" />
                    주의사항
                  </h3>
                  <ul className="space-y-2">
                    {detail.sections.submit.guide.map((guide, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-700">
                        <span className="text-indigo-600 mt-1">•</span>
                        <span>{guide}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* 제출 폼 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                제출 폼
              </h2>

              <form className="space-y-6" onSubmit={(e) => {
                e.preventDefault();
                if (!submitFile) return;
                const newSubmission: Submission = {
                  id: Date.now().toString(),
                  hackathonSlug: slug,
                  fileName: submitFile.name,
                  fileSize: submitFile.size < 1024 * 1024
                    ? `${(submitFile.size / 1024).toFixed(1)} KB`
                    : `${(submitFile.size / (1024 * 1024)).toFixed(1)} MB`,
                  notes: submitNotes,
                  submittedAt: new Date().toISOString(),
                };
                addSubmission(newSubmission);
                setSubmissions(getSubmissions(slug));
                setSubmitFile(null);
                setSubmitNotes('');
                // 파일 input 리셋
                const fileInput = e.currentTarget.querySelector('input[type="file"]') as HTMLInputElement;
                if (fileInput) fileInput.value = '';
                alert('제출이 완료되었습니다!');
              }}>
                {/* 제출 파일 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    파일 (ZIP) 또는 PDF, CSV 등 (해커톤 설정에 따라) *
                  </label>
                  <input
                    type="file"
                    accept=".zip,.pdf,.csv"
                    onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    허용 형식: {detail.sections.submit.allowedArtifactTypes.join(', ')}
                  </p>
                  {submitFile && (
                    <p className="mt-2 text-sm text-green-600">
                      선택된 파일: {submitFile.name}
                    </p>
                  )}
                </div>

                {/* 메모 (optional) */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    메모 (notes, optional)
                  </label>
                  <textarea
                    value={submitNotes}
                    onChange={(e) => setSubmitNotes(e.target.value)}
                    rows={4}
                    placeholder="제출물에 대한 추가 설명이나 메모를 입력하세요 (선택사항)"
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>

                {/* 제출 버튼 */}
                <div className="pt-4 border-t border-gray-200 flex gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium"
                  >
                    <Upload className="w-5 h-5" />
                    제출하기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitFile(null);
                      setSubmitNotes('');
                    }}
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors font-medium"
                  >
                    초기화
                  </button>
                </div>
              </form>
            </div>

            {/* 제출 이력 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                제출 이력
              </h2>
              {submissions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">아직 제출한 내역이 없습니다.</p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900 truncate">{sub.fileName}</span>
                          <span className="text-xs text-gray-500">({sub.fileSize})</span>
                        </div>
                        {sub.notes && (
                          <p className="text-sm text-gray-600 truncate">{sub.notes}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(sub.submittedAt).toLocaleString('ko-KR')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('이 제출물을 삭제하시겠습니까?')) {
                            deleteSubmission(sub.id);
                            setSubmissions(getSubmissions(slug));
                          }
                        }}
                        className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        title="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Tabs.Content>

        {/* Dataset Tab */}
        {detail.sections.dataset && (
          <Tabs.Content value="dataset">
            {detail.sections.dataset.available ? (
              <div className="space-y-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    데이터셋 다운로드
                  </h2>
                  {detail.sections.dataset.description && (
                    <p className="text-gray-700 mb-6">{detail.sections.dataset.description}</p>
                  )}

                  {detail.sections.dataset.files && detail.sections.dataset.files.length > 0 && (
                    <div className="space-y-3">
                      {detail.sections.dataset.files.map((file, index) => (
                        <div
                          key={index}
                          className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-gray-900">{file.name}</h3>
                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded">
                                  {file.format}
                                </span>
                                <span className="text-sm text-gray-500">{file.size}</span>
                              </div>
                              <p className="text-sm text-gray-600">{file.description}</p>
                            </div>
                            <a
                              href={file.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
                            >
                              <Download className="w-4 h-4" />
                              다운로드
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {detail.sections.dataset.updatedAt && (
                    <p className="text-sm text-gray-500 mt-6">
                      최종 업데이트: {formatDate(detail.sections.dataset.updatedAt)}
                    </p>
                  )}
                </div>

                {detail.sections.dataset.note && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                    <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5" />
                      이용 안내
                    </h3>
                    <p className="text-amber-800 text-sm">{detail.sections.dataset.note}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">데이터셋 이용 불가</h3>
                <p className="text-gray-600">
                  {detail.sections.dataset.note || '이 대회의 데이터셋은 현재 이용할 수 없습니다.'}
                </p>
              </div>
            )}
          </Tabs.Content>
        )}
      </Tabs.Root>
    </div>
  );
}