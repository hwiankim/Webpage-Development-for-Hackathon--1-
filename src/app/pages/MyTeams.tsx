import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { getMyTeams, getTeamMembers, removeMyTeam, removeTeamMember, getTeams, getHackathons } from '../data';
import type { MyTeamInfo, TeamMember, Team } from '../types';
import { Users, Crown, LogOut, AlertCircle, ExternalLink, Calendar, MapPin } from 'lucide-react';
import { formatDate, formatDateShort } from '../utils';

export function MyTeams() {
  const [allMyTeams, setAllMyTeams] = useState<Array<{ hackathonSlug: string; team: MyTeamInfo; teamInfo: Team | undefined }>>([]);
  const [selectedTeamCode, setSelectedTeamCode] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<Record<string, TeamMember[]>>({});
  const [showLeaveConfirm, setShowLeaveConfirm] = useState<string | null>(null);

  useEffect(() => {
    // 모든 해커톤에서 내가 속한 팀 가져오기
    const hackathons = getHackathons();
    const teams = getTeams();
    
    const myTeamsData: Array<{ hackathonSlug: string; team: MyTeamInfo; teamInfo: Team | undefined }> = [];
    
    hackathons.forEach((hackathon) => {
      const myTeams = getMyTeams(hackathon.slug);
      myTeams.forEach((team) => {
        const teamInfo = teams.find(t => t.teamCode === team.teamCode);
        myTeamsData.push({
          hackathonSlug: hackathon.slug,
          team,
          teamInfo
        });
      });
    });

    setAllMyTeams(myTeamsData);

    // 각 팀의 멤버 정보 로드
    const membersData: Record<string, TeamMember[]> = {};
    myTeamsData.forEach(({ team }) => {
      const members = getTeamMembers(team.teamCode);
      
      // 멤버가 없으면 샘플 데이터
      if (members.length === 0) {
        membersData[team.teamCode] = [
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
      } else {
        membersData[team.teamCode] = members;
      }
    });

    setTeamMembers(membersData);
  }, []);

  const handleLeaveTeam = (hackathonSlug: string, teamCode: string) => {
    removeMyTeam(hackathonSlug);
    removeTeamMember(teamCode, 'user-001');
    
    setAllMyTeams(prev => prev.filter(t => t.team.teamCode !== teamCode));
    setShowLeaveConfirm(null);
    setSelectedTeamCode(null);
  };

  const handleRemoveMember = (teamCode: string, userId: string) => {
    removeTeamMember(teamCode, userId);
    setTeamMembers(prev => ({
      ...prev,
      [teamCode]: prev[teamCode].filter(m => m.userId !== userId)
    }));
  };

  const getHackathonInfo = (slug: string) => {
    const hackathons = getHackathons();
    return hackathons.find(h => h.slug === slug);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">내 팀 관리</h1>
        <p className="text-gray-600">참여 중인 팀을 확인하고 관리하세요</p>
      </div>

      {allMyTeams.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">참여 중인 팀이 없습니다.</p>
          <Link
            to="/camp"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            <Users className="w-4 h-4" />
            팀 찾아보기
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {allMyTeams.map(({ hackathonSlug, team, teamInfo }) => {
            const hackathon = getHackathonInfo(hackathonSlug);
            const isExpanded = selectedTeamCode === team.teamCode;
            const members = teamMembers[team.teamCode] || [];

            return (
              <div
                key={team.teamCode}
                className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Team Header */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">{team.teamName}</h2>
                        {team.role === 'leader' ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full font-medium">
                            <Crown className="w-4 h-4" />
                            팀장
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full font-medium">
                            팀원
                          </span>
                        )}
                      </div>
                      {hackathon && (
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <Link
                            to={`/hackathons/${hackathonSlug}`}
                            className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-medium"
                          >
                            <MapPin className="w-4 h-4" />
                            {hackathon.title}
                          </Link>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            가입일: {formatDateShort(team.joinedAt)}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setShowLeaveConfirm(team.teamCode)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      팀 나가기
                    </button>
                  </div>

                  {teamInfo && (
                    <div className="bg-white/70 rounded-lg p-4 mb-3">
                      <p className="text-sm text-gray-700">{teamInfo.intro}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setSelectedTeamCode(isExpanded ? null : team.teamCode)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white text-indigo-700 rounded-md hover:bg-indigo-50 transition-colors text-sm font-medium"
                    >
                      <Users className="w-4 h-4" />
                      팀원 {members.length}명 {isExpanded ? '숨기기' : '보기'}
                    </button>

                    {teamInfo?.contact && (
                      <a
                        href={teamInfo.contact.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-4 py-2 bg-white text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        연락처
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Team Members (Expandable) */}
                {isExpanded && (
                  <div className="p-6 bg-gray-50 border-t border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-600" />
                      팀원 목록 ({members.length}명)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {members.map((member) => (
                        <div
                          key={member.userId}
                          className="bg-white rounded-lg p-4 border border-gray-200"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-900">{member.username}</span>
                              {member.role === 'leader' && (
                                <Crown className="w-4 h-4 text-yellow-600" />
                              )}
                            </div>
                            {team.role === 'leader' && member.role !== 'leader' && (
                              <button
                                onClick={() => handleRemoveMember(team.teamCode, member.userId)}
                                className="text-xs text-red-600 hover:text-red-700 font-medium"
                              >
                                제거
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {member.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-gray-500 mt-2">
                            가입일: {formatDateShort(member.joinedAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Leave Team Confirmation Modal */}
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
                {allMyTeams.find(t => t.team.teamCode === showLeaveConfirm)?.team.role === 'leader' && (
                  <p className="text-sm text-red-600 mt-2">
                    ⚠️ 팀장이 나가면 팀이 삭제될 수 있습니다.
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLeaveConfirm(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                취소
              </button>
              <button
                onClick={() => {
                  const teamData = allMyTeams.find(t => t.team.teamCode === showLeaveConfirm);
                  if (teamData) {
                    handleLeaveTeam(teamData.hackathonSlug, teamData.team.teamCode);
                  }
                }}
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
