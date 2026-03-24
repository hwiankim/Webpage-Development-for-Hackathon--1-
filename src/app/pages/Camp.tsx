import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router';
import { getTeams, getHackathons, saveTeam, deleteTeam } from '../data';
import { formatDateShort } from '../utils';
import { Users, Plus, Search, Filter, ExternalLink, Trash2, Edit2, MessageCircle, Send } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import type { Team } from '../types';

export function Camp() {
  const [searchParams, setSearchParams] = useSearchParams();
  const hackathonFilter = searchParams.get('hackathon');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [forceUpdate, setForceUpdate] = useState(0);
  
  // 쪽지 보내기 모달
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [messageContent, setMessageContent] = useState('');

  const hackathons = getHackathons();
  const allTeams = getTeams();

  const filteredTeams = useMemo(() => {
    let teams = allTeams;

    // Hackathon filter
    if (hackathonFilter) {
      teams = teams.filter(team => team.hackathonSlug === hackathonFilter);
    }

    // Status filter
    if (statusFilter === 'open') {
      teams = teams.filter(team => team.isOpen);
    } else if (statusFilter === 'closed') {
      teams = teams.filter(team => !team.isOpen);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      teams = teams.filter(
        team =>
          team.name.toLowerCase().includes(query) ||
          team.intro.toLowerCase().includes(query) ||
          team.lookingFor.some(role => role.toLowerCase().includes(query))
      );
    }

    return teams;
  }, [allTeams, hackathonFilter, statusFilter, searchQuery, forceUpdate]);

  const handleCreateTeam = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const lookingForValue = formData.get('lookingFor') as string;
    const lookingFor = lookingForValue
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const team: Team = {
      teamCode: editingTeam?.teamCode || `T-${Date.now()}`,
      hackathonSlug: formData.get('hackathonSlug') as string,
      name: formData.get('name') as string,
      isOpen: formData.get('isOpen') === 'true',
      memberCount: parseInt(formData.get('memberCount') as string),
      lookingFor,
      intro: formData.get('intro') as string,
      contact: {
        type: 'link',
        url: formData.get('contactUrl') as string,
      },
      createdAt: editingTeam?.createdAt || new Date().toISOString(),
    };

    saveTeam(team);
    setIsDialogOpen(false);
    setEditingTeam(null);
    setForceUpdate(prev => prev + 1);
  };

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setIsDialogOpen(true);
  };

  const handleDelete = (teamCode: string) => {
    if (confirm('정말로 이 팀을 삭제하시겠습니까?')) {
      deleteTeam(teamCode);
      setForceUpdate(prev => prev + 1);
    }
  };

  const getHackathonTitle = (slug: string) => {
    const hackathon = hackathons.find(h => h.slug === slug);
    return hackathon?.title || slug;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">팀 모집</h1>
        <p className="text-gray-600">해커톤에 함께 참여할 팀원을 찾아보세요!</p>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="팀명, 소개, 모집 역할 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'open' | 'closed')}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">모든 상태</option>
              <option value="open">모집중</option>
              <option value="closed">모집완료</option>
            </select>
          </div>

          {/* Hackathon Filter */}
          <div>
            <select
              value={hackathonFilter || ''}
              onChange={(e) => {
                if (e.target.value) {
                  setSearchParams({ hackathon: e.target.value });
                } else {
                  setSearchParams({});
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">모든 해커톤</option>
              {hackathons.map((hackathon) => (
                <option key={hackathon.slug} value={hackathon.slug}>
                  {hackathon.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            총 <span className="font-semibold text-indigo-600">{filteredTeams.length}</span>개 팀
          </p>
          <button
            onClick={() => {
              setEditingTeam(null);
              setIsDialogOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            팀 등록하기
          </button>
        </div>
      </div>

      {/* Teams Grid */}
      {filteredTeams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => (
            <div
              key={team.teamCode}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-lg text-gray-900">{team.name}</h3>
                    {team.isOpen ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-medium">
                        모집중
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded font-medium">
                        모집완료
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/hackathons/${team.hackathonSlug}`}
                    className="text-sm text-indigo-600 hover:underline"
                  >
                    {getHackathonTitle(team.hackathonSlug)}
                  </Link>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEdit(team)}
                    className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                    title="수정"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(team.teamCode)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title="삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-gray-700 text-sm mb-4 line-clamp-3">{team.intro}</p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>팀원 {team.memberCount}명</span>
                </div>

                {team.lookingFor.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {team.lookingFor.map((role) => (
                      <span key={role} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded">
                        {role}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500">
                  등록일: {formatDateShort(team.createdAt)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedTeam(team);
                      setIsMessageDialogOpen(true);
                    }}
                    className="flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    쪽지
                  </button>
                  <a
                    href={team.contact.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-indigo-600 hover:underline font-medium"
                  >
                    연락하기
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">조건에 맞는 팀이 없습니다.</p>
          <button
            onClick={() => {
              setEditingTeam(null);
              setIsDialogOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            첫 팀 등록하기
          </button>
        </div>
      )}

      {/* Create/Edit Team Dialog */}
      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-50 max-h-[90vh] overflow-y-auto">
            <Dialog.Title className="text-xl font-bold text-gray-900 mb-4">
              {editingTeam ? '팀 정보 수정' : '새 팀 등록'}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              {editingTeam ? '팀 정보를 수정합니다' : '새로운 팀을 등록합니다'}
            </Dialog.Description>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  해커톤 선택
                </label>
                <select
                  name="hackathonSlug"
                  defaultValue={editingTeam?.hackathonSlug || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">해커톤과 연결하지 않음</option>
                  {hackathons.map((hackathon) => (
                    <option key={hackathon.slug} value={hackathon.slug}>
                      {hackathon.title}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  * 해커톤과 연결하지 않고도 팀 모집글을 작성할 수 있습니다.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  팀 이름 *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  defaultValue={editingTeam?.name}
                  placeholder="예: 404found"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  팀 소개 *
                </label>
                <textarea
                  name="intro"
                  required
                  defaultValue={editingTeam?.intro}
                  rows={3}
                  placeholder="팀에 대해 간단히 소개해주세요"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  현재 팀원 수 *
                </label>
                <input
                  type="number"
                  name="memberCount"
                  required
                  min="1"
                  defaultValue={editingTeam?.memberCount || 1}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  모집 역할 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  name="lookingFor"
                  defaultValue={editingTeam?.lookingFor.join(', ')}
                  placeholder="예: Frontend, Designer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  연락 링크 *
                </label>
                <input
                  type="url"
                  name="contactUrl"
                  required
                  defaultValue={editingTeam?.contact.url}
                  placeholder="https://open.kakao.com/o/example"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  모집 상태 *
                </label>
                <select
                  name="isOpen"
                  required
                  defaultValue={editingTeam?.isOpen ? 'true' : 'false'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="true">모집중</option>
                  <option value="false">모집완료</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingTeam(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                >
                  {editingTeam ? '수정하기' : '등록하기'}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Message Dialog */}
      <Dialog.Root open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-50">
            <Dialog.Title className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-purple-600" />
              쪽지 보내기
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              팀에게 쪽지를 전송합니다
            </Dialog.Description>

            {selectedTeam && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">받는 팀:</p>
                <p className="font-semibold text-gray-900">{selectedTeam.name}</p>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(`쪽지가 "${selectedTeam?.name}" 팀에게 전송되었습니다!\n\n내용: ${messageContent}`);
                setIsMessageDialogOpen(false);
                setSelectedTeam(null);
                setMessageContent('');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  메시지 *
                </label>
                <textarea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  required
                  rows={6}
                  placeholder="팀에게 보낼 메시지를 입력하세요..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {messageContent.length} / 500자
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsMessageDialogOpen(false);
                    setSelectedTeam(null);
                    setMessageContent('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  전송
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}