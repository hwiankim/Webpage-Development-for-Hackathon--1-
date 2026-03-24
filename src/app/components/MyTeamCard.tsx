import { useState, useEffect } from 'react';
import { getMyTeams, getTeamMembers, removeMyTeam, removeTeamMember, getTeams } from '../data';
import type { MyTeamInfo, TeamMember } from '../types';
import { Users, Crown, LogOut, AlertCircle } from 'lucide-react';
import { formatDate } from '../utils';

interface MyTeamCardProps {
  hackathonSlug: string;
}

export function MyTeamCard({ hackathonSlug }: MyTeamCardProps) {
  const [myTeam, setMyTeam] = useState<MyTeamInfo | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  useEffect(() => {
    // 내 팀 정보 로드
    const teams = getMyTeams(hackathonSlug);
    if (teams.length > 0) {
      const team = teams[0];
      setMyTeam(team);
      
      // 팀원 정보 로드
      const members = getTeamMembers(team.teamCode);
      
      // 팀원이 없으면 샘플 데이터 생성
      if (members.length === 0) {
        const sampleMembers: TeamMember[] = [
          {
            userId: 'user-001',
            username: '나 (현재 사용자)',
            teamCode: team.teamCode,
            role: team.role,
            skills: ['Python', 'Machine Learning', 'Data Analysis'],
            joinedAt: team.joinedAt
          },
          {
            userId: 'user-002',
            username: '팀원 A',
            teamCode: team.teamCode,
            role: 'member',
            skills: ['JavaScript', 'React', 'Node.js'],
            joinedAt: new Date().toISOString()
          },
          {
            userId: 'user-003',
            username: '팀원 B',
            teamCode: team.teamCode,
            role: 'member',
            skills: ['Java', 'Spring', 'Database'],
            joinedAt: new Date().toISOString()
          }
        ];
        setTeamMembers(sampleMembers);
      } else {
        setTeamMembers(members);
      }
    }
  }, [hackathonSlug]);

  const handleLeaveTeam = () => {
    if (myTeam) {
      // 내 팀 정보 삭제
      removeMyTeam(hackathonSlug);
      
      // 팀원 목록에서도 삭제 (현재 사용자)
      removeTeamMember(myTeam.teamCode, 'user-001');
      
      setMyTeam(null);
      setTeamMembers([]);
      setShowLeaveConfirm(false);
    }
  };

  const handleRemoveMember = (userId: string) => {
    if (myTeam && myTeam.role === 'leader') {
      removeTeamMember(myTeam.teamCode, userId);
      setTeamMembers(prev => prev.filter(m => m.userId !== userId));
    }
  };

  if (!myTeam) {
    return null;
  }

  // 실제 팀 정보 가져오기
  const teams = getTeams(hackathonSlug);
  const teamInfo = teams.find(t => t.teamCode === myTeam.teamCode);

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          내 팀
        </h2>
        <button
          onClick={() => setShowLeaveConfirm(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
        >
          <LogOut className="w-4 h-4" />
          팀 나가기
        </button>
      </div>

      {/* 팀 정보 */}
      <div className="bg-white rounded-lg p-4 mb-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{myTeam.teamName}</h3>
          {myTeam.role === 'leader' ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
              <Crown className="w-3 h-3" />
              팀장
            </span>
          ) : (
            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">
              팀원
            </span>
          )}
        </div>
        {teamInfo && (
          <p className="text-sm text-gray-600 mb-3">{teamInfo.intro}</p>
        )}
        <p className="text-xs text-gray-500">
          가입일: {formatDate(myTeam.joinedAt)}
        </p>
      </div>

      {/* 팀원 목록 */}
      <div className="bg-white rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Users className="w-4 h-4" />
          팀원 ({teamMembers.length}명)
        </h4>
        <div className="space-y-3">
          {teamMembers.map((member) => (
            <div
              key={member.userId}
              className="flex items-start justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900">{member.username}</span>
                  {member.role === 'leader' && (
                    <Crown className="w-3.5 h-3.5 text-yellow-600" />
                  )}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              {myTeam.role === 'leader' && member.role !== 'leader' && (
                <button
                  onClick={() => handleRemoveMember(member.userId)}
                  className="ml-2 text-red-600 hover:text-red-700 text-xs"
                >
                  제거
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 팀 나가기 확인 모달 */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">팀 나가기</h3>
                <p className="text-sm text-gray-600">
                  정말로 팀에서 나가시겠습니까? 이 작업은 되돌릴 수 없습니다.
                </p>
                {myTeam.role === 'leader' && (
                  <p className="text-sm text-red-600 mt-2">
                    ⚠️ 팀장이 나가면 팀이 삭제될 수 있습니다.
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLeaveConfirm(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                취소
              </button>
              <button
                onClick={handleLeaveTeam}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
              >
                나가기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
