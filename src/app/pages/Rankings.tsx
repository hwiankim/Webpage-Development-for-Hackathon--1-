import { useMemo, useState } from 'react';
import { Trophy, Medal, Award, TrendingUp, Calendar } from 'lucide-react';
import rankingsData from '../../imports/rankings.json';

type PeriodFilter = 'all' | '30days' | '7days' | '1day' | 'custom';

export function Rankings() {
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // 필터링된 랭킹 데이터
  const filteredRankings = useMemo(() => {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return rankingsData.filter(user => {
      const lastActivity = new Date(user.lastActivityDate);
      
      if (periodFilter === '1day') {
        return lastActivity >= oneDayAgo;
      } else if (periodFilter === '7days') {
        return lastActivity >= sevenDaysAgo;
      } else if (periodFilter === '30days') {
        return lastActivity >= thirtyDaysAgo;
      } else if (periodFilter === 'custom') {
        if (!customStartDate && !customEndDate) return true;
        
        const startDate = customStartDate ? new Date(customStartDate) : new Date(0);
        const endDate = customEndDate ? new Date(customEndDate) : new Date();
        
        return lastActivity >= startDate && lastActivity <= endDate;
      }
      return true; // 'all'
    }).sort((a, b) => b.points - a.points);
  }, [periodFilter, customStartDate, customEndDate]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) {
      return <Trophy className="w-5 h-5 text-yellow-500" />;
    } else if (rank === 2) {
      return <Medal className="w-5 h-5 text-gray-400" />;
    } else if (rank === 3) {
      return <Award className="w-5 h-5 text-amber-600" />;
    }
    return null;
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    if (rank === 2) return 'bg-gray-100 text-gray-700 border-gray-300';
    if (rank === 3) return 'bg-amber-100 text-amber-700 border-amber-300';
    return 'bg-white text-gray-700 border-gray-200';
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">랭킹</h1>
        <p className="text-gray-600">해커톤 전체 참여 및 순위 기록에 대한 유저별 랭킹을 확인하세요</p>
      </div>

      {/* 기간 필터 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">기간 필터</h3>
        <div className="flex flex-wrap gap-2">
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              periodFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setPeriodFilter('all')}
          >
            전체
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              periodFilter === '30days'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setPeriodFilter('30days')}
          >
            최근 30일
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              periodFilter === '7days'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setPeriodFilter('7days')}
          >
            최근 7일
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              periodFilter === '1day'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setPeriodFilter('1day')}
          >
            최근 1일
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              periodFilter === 'custom'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setPeriodFilter('custom')}
          >
            사용자 정의
          </button>
        </div>

        {periodFilter === 'custom' && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <h4 className="text-sm font-semibold text-gray-700">기간 설정</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">시작 날짜</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  max={customEndDate || undefined}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">종료 날짜</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  min={customStartDate || undefined}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
            </div>
            {(customStartDate || customEndDate) && (
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {customStartDate && customEndDate ? (
                    <>선택된 기간: {customStartDate} ~ {customEndDate}</>
                  ) : customStartDate ? (
                    <>{customStartDate} 이후</>
                  ) : (
                    <>{customEndDate} 이전</>
                  )}
                </span>
                <button
                  onClick={() => {
                    setCustomStartDate('');
                    setCustomEndDate('');
                  }}
                  className="text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  초기화
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 통계 정보 - 상위 3명 */}
      {filteredRankings.length > 0 && (
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6 border border-yellow-200">
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="w-6 h-6 text-yellow-600" />
              <h3 className="font-semibold text-gray-900">1위</h3>
            </div>
            {filteredRankings[0] && (
              <div>
                <p className="text-lg font-bold text-gray-900">{filteredRankings[0].nickname}</p>
                <p className="text-sm text-gray-600">{filteredRankings[0].points.toLocaleString()} points</p>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <Medal className="w-6 h-6 text-gray-600" />
              <h3 className="font-semibold text-gray-900">2위</h3>
            </div>
            {filteredRankings[1] && (
              <div>
                <p className="text-lg font-bold text-gray-900">{filteredRankings[1].nickname}</p>
                <p className="text-sm text-gray-600">{filteredRankings[1].points.toLocaleString()} points</p>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-6 border border-amber-200">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-6 h-6 text-amber-600" />
              <h3 className="font-semibold text-gray-900">3위</h3>
            </div>
            {filteredRankings[2] && (
              <div>
                <p className="text-lg font-bold text-gray-900">{filteredRankings[2].nickname}</p>
                <p className="text-sm text-gray-600">{filteredRankings[2].points.toLocaleString()} points</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 글로벌 랭킹 테이블 */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-900">글로벌 랭킹</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            총 {filteredRankings.length}명의 참가자
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 w-20">Rank</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">닉네임</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Points</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">참여 대회</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">최고 순위</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredRankings.map((user, index) => {
                const rank = index + 1;
                const topRank = user.topRankings.length > 0 ? Math.min(...user.topRankings) : null;
                
                return (
                  <tr 
                    key={user.userId}
                    className={`hover:bg-gray-50 transition-colors ${
                      rank <= 3 ? 'bg-gradient-to-r from-transparent to-transparent hover:from-indigo-50/30' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getRankIcon(rank)}
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full border font-semibold text-sm ${getRankBadgeColor(rank)}`}>
                          {rank}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${rank <= 3 ? 'text-gray-900' : 'text-gray-700'}`}>
                        {user.nickname}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-semibold text-indigo-600">
                        {user.points.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-gray-600">
                        {user.hackathonsParticipated}회
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {topRank && (
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          topRank === 1 ? 'bg-yellow-100 text-yellow-700' :
                          topRank === 2 ? 'bg-gray-100 text-gray-700' :
                          topRank === 3 ? 'bg-amber-100 text-amber-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {topRank}위
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredRankings.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500">해당 기간에 활동한 사용자가 없습니다.</p>
            <button
              onClick={() => setPeriodFilter('all')}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
              전체 기간 보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}