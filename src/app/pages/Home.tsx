import { Link } from 'react-router';
import { getHackathons, getHackathonDetail } from '../data';
import { formatDateShort, getStatusText, getStatusColor, getDaysRemaining, getDaysUntilStart } from '../utils';
import { Calendar, ExternalLink, Clock, Info, CheckCircle2, XCircle, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import * as HoverCard from '@radix-ui/react-hover-card';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

// 해커톤별 썸네일 이미지 및 색상 테마 매핑
const getHackathonTheme = (slug: string, tags: string[]) => {
  // 태그 기반 자동 테마 설정
  const themes: { [key: string]: { image: string; gradient: string } } = {
    // AI/ML 관련
    'LLM': {
      image: 'https://images.unsplash.com/photo-1717501219687-ddce079f704b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBSSUyMG1hY2hpbmUlMjBsZWFybmluZyUyMG5ldXJhbCUyMG5ldHdvcmt8ZW58MXx8fHwxNzc0MzU5NDQ3fDA&ixlib=rb-4.1.0&q=80&w=1080',
      gradient: 'from-purple-600 to-blue-600'
    },
    'Idea': {
      image: 'https://images.unsplash.com/photo-1566915896913-549d796d2166?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2RpbmclMjBwcm9ncmFtbWluZyUyMGRldmVsb3BlciUyMHdvcmtzcGFjZXxlbnwxfHx8fDE3NzQzNTk0NDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
      gradient: 'from-indigo-500 to-purple-600'
    },
    'Medical': {
      image: 'https://images.unsplash.com/photo-1758691463610-3c2ecf5fb3fa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGhjYXJlJTIwbWVkaWNhbCUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzc0Mjc5Nzc3fDA&ixlib=rb-4.1.0&q=80&w=1080',
      gradient: 'from-green-500 to-emerald-600'
    },
    'Vision': {
      image: 'https://images.unsplash.com/photo-1554936970-ce06538caf54?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21wdXRlciUyMHZpc2lvbiUyMGNhbWVyYSUyMGRldGVjdGlvbnxlbnwxfHx8fDE3NzQzNTk0NDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
      gradient: 'from-cyan-500 to-blue-600'
    },
    'Satellite': {
      image: 'https://images.unsplash.com/photo-1712512162392-d523620fbaa2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYXRlbGxpdGUlMjBlYXJ0aCUyMG9ic2VydmF0aW9uJTIwc3BhY2V8ZW58MXx8fHwxNzc0MzU5NDQ5fDA&ixlib=rb-4.1.0&q=80&w=1080',
      gradient: 'from-slate-700 to-blue-900'
    },
    'NLP': {
      image: 'https://images.unsplash.com/photo-1762328862557-e0a36587cd3c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmFsJTIwbGFuZ3VhZ2UlMjBwcm9jZXNzaW5nJTIwY2hhdGJvdHxlbnwxfHx8fDE3NzQzNTk0NDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
      gradient: 'from-violet-600 to-purple-700'
    },
    'default': {
      image: '',
      gradient: 'from-indigo-500 to-purple-600'
    }
  };

  // 태그 기반으로 테마 찾기
  for (const tag of tags) {
    if (themes[tag]) {
      return themes[tag];
    }
  }

  // 기본 테마
  return themes.default;
};

export function Home() {
  const hackathons = getHackathons();
  const [statusFilter, setStatusFilter] = useState<'all' | 'ongoing' | 'upcoming' | 'ended'>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // 모든 태그 추출
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    hackathons.forEach(h => h.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, [hackathons]);

  // 필터링된 해커톤
  const filteredHackathons = useMemo(() => {
    return hackathons.filter(h => {
      // 상태 필터
      if (statusFilter !== 'all' && h.status !== statusFilter) {
        return false;
      }
      // 태그 필터
      if (selectedTags.length > 0) {
        return selectedTags.some(tag => h.tags.includes(tag));
      }
      return true;
    });
  }, [hackathons, statusFilter, selectedTags]);

  const groupedHackathons = useMemo(() => {
    return {
      ongoing: filteredHackathons.filter(h => h.status === 'ongoing'),
      upcoming: filteredHackathons.filter(h => h.status === 'upcoming'),
      ended: filteredHackathons.filter(h => h.status === 'ended'),
    };
  }, [filteredHackathons]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const HackathonCard = ({ hackathon }: { hackathon: typeof hackathons[0] }) => {
    const daysRemaining = getDaysRemaining(hackathon.period.submissionDeadlineAt);
    const daysUntilStart = hackathon.period.startAt ? getDaysUntilStart(hackathon.period.startAt) : 0;
    const isOngoing = hackathon.status === 'ongoing';
    const isUpcoming = hackathon.status === 'upcoming';
    const isEnded = hackathon.status === 'ended';
    const detail = getHackathonDetail(hackathon.slug);

    // 해커톤 테마 가져오기
    const theme = getHackathonTheme(hackathon.slug, hackathon.tags);

    return (
      <HoverCard.Root openDelay={200} closeDelay={100}>
        <HoverCard.Trigger asChild>
          <Link
            to={`/hackathons/${hackathon.slug}`}
            className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 duration-200 block"
          >
            <div className={`aspect-video relative overflow-hidden ${theme.image ? '' : `bg-gradient-to-br ${theme.gradient}`}`}>
              {theme.image ? (
                <>
                  <ImageWithFallback
                    src={theme.image}
                    alt={hackathon.title}
                    className="w-full h-full object-cover"
                  />
                  {/* 오버레이 그라디언트 */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-30`}></div>
                </>
              ) : null}
              
              <div className="absolute top-3 left-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(hackathon.status)}`}>
                  {getStatusText(hackathon.status)}
                </span>
              </div>
              {isOngoing && daysRemaining >= 0 && (
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                  <Clock className="w-4 h-4 text-red-600" />
                  <span className="text-sm font-medium text-red-600">D-{daysRemaining}</span>
                </div>
              )}
              {isUpcoming && daysUntilStart > 0 && (
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-600">D+{daysUntilStart}</span>
                </div>
              )}
              {isEnded && (
                <div className="absolute top-3 right-3">
                  {hackathon.dataAvailable ? (
                    <div className="bg-green-50 border border-green-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                      <span className="text-xs font-medium text-green-700">데이터 이용 가능</span>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5 text-gray-500" />
                      <span className="text-xs font-medium text-gray-600">데이터 이용 불가</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-5">
              <h3 className="font-semibold text-lg text-gray-900 mb-3 line-clamp-2 min-h-[3.5rem]">
                {hackathon.title}
              </h3>

              <div className="flex flex-wrap gap-2 mb-4">
                {hackathon.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>참가자: {hackathon.participantCount?.toLocaleString() || 0}명</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>제출 마감: {formatDateShort(hackathon.period.submissionDeadlineAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>종료: {formatDateShort(hackathon.period.endAt)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-indigo-600 text-sm font-medium">자세히 보기</span>
                <ExternalLink className="w-4 h-4 text-indigo-600" />
              </div>
            </div>
          </Link>
        </HoverCard.Trigger>

        {detail && (
          <HoverCard.Portal>
            <HoverCard.Content
              side="right"
              align="start"
              sideOffset={10}
              className="w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-5 z-50 animate-in fade-in-0 zoom-in-95"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">대회 개요</h4>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {detail?.sections.overview.summary || '상세 정보를 확인해주세요.'}
                    </p>
                  </div>
                </div>

                {detail?.sections.overview.teamPolicy && (
                  <div className="pt-3 border-t border-gray-100">
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>
                        • {detail.sections.overview.teamPolicy.allowSolo ? '개인/팀 참가 가능' : '팀 참가만 가능'}
                      </p>
                      <p>
                        • 최대 팀 인원: {detail.sections.overview.teamPolicy.maxTeamSize}명
                      </p>
                    </div>
                  </div>
                )}

                {detail?.sections.eval && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-gray-900">평가 지표:</span> {detail.sections.eval.metricName}
                    </p>
                  </div>
                )}
              </div>
              <HoverCard.Arrow className="fill-white" />
            </HoverCard.Content>
          </HoverCard.Portal>
        )}
      </HoverCard.Root>
    );
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">해커톤</h1>
        <p className="text-gray-600">참여 가능한 해커톤을 확인하고 도전해보세요!</p>
      </div>

      {/* 필터링 옵션 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">상태 필터</h3>
          <div className="flex flex-wrap gap-2">
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setStatusFilter('all')}
            >
              전체
            </button>
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                statusFilter === 'ongoing'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setStatusFilter('ongoing')}
            >
              진행중
            </button>
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                statusFilter === 'upcoming'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setStatusFilter('upcoming')}
            >
              예정
            </button>
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                statusFilter === 'ended'
                  ? 'bg-gray-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setStatusFilter('ended')}
            >
              종료
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">태그 필터</h3>
            {selectedTags.length > 0 && (
              <button
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                onClick={() => setSelectedTags([])}
              >
                모두 해제
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <button
                key={tag}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  selectedTags.includes(tag)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {selectedTags.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">선택된 태그</h4>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-md text-sm font-medium hover:bg-indigo-200 transition-colors flex items-center gap-1.5 group"
                >
                  <span>{tag}</span>
                  <X className="w-3.5 h-3.5 group-hover:text-indigo-900" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 진행중인 해커톤 */}
      {groupedHackathons.ongoing.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-900">진행중</h2>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
              {groupedHackathons.ongoing.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedHackathons.ongoing.map((hackathon) => (
              <HackathonCard key={hackathon.slug} hackathon={hackathon} />
            ))}
          </div>
        </div>
      )}

      {/* 예정된 해커톤 */}
      {groupedHackathons.upcoming.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-900">예정</h2>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
              {groupedHackathons.upcoming.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedHackathons.upcoming.map((hackathon) => (
              <HackathonCard key={hackathon.slug} hackathon={hackathon} />
            ))}
          </div>
        </div>
      )}

      {/* 종료된 해커톤 */}
      {groupedHackathons.ended.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-900">종료</h2>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded-full">
              {groupedHackathons.ended.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedHackathons.ended.map((hackathon) => (
              <HackathonCard key={hackathon.slug} hackathon={hackathon} />
            ))}
          </div>
        </div>
      )}

      {filteredHackathons.length === 0 && (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">필터 조건에 맞는 해커톤이 없습니다.</p>
          <button
            onClick={() => {
              setStatusFilter('all');
              setSelectedTags([]);
            }}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            필터 초기화
          </button>
        </div>
      )}
    </div>
  );
}