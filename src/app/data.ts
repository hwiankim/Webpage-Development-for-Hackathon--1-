import hackathonsData from '../imports/public_hackathons.json';
import hackathonDetailData from '../imports/public_hackathon_detail.json';
import leaderboardData from '../imports/public_leaderboard.json';
import teamsData from '../imports/public_teams.json';
import type { Hackathon, HackathonDetail, Leaderboard, Team, TeamInvite, TeamMember, MyTeamInfo } from './types';
import { calculateStatus } from './utils';

// Load initial data with calculated status
export const initialHackathons: Hackathon[] = (hackathonsData as Hackathon[]).map(h => ({
  ...h,
  status: calculateStatus(h.period.startAt, h.period.submissionDeadlineAt, h.period.endAt),
}));

// Parse hackathon details
const mainDetail = hackathonDetailData as any;
const detailsMap: Record<string, HackathonDetail> = {
  [mainDetail.slug]: {
    slug: mainDetail.slug,
    title: mainDetail.title,
    sections: mainDetail.sections,
  },
};

// Add extra details
if (mainDetail.extraDetails) {
  mainDetail.extraDetails.forEach((detail: any) => {
    detailsMap[detail.slug] = {
      slug: detail.slug,
      title: detail.title,
      sections: detail.sections,
    };
  });
}

export const hackathonDetails = detailsMap;

// Parse leaderboards
const mainLeaderboard = leaderboardData as any;
const leaderboardsMap: Record<string, Leaderboard> = {
  [mainLeaderboard.hackathonSlug]: {
    hackathonSlug: mainLeaderboard.hackathonSlug,
    updatedAt: mainLeaderboard.updatedAt,
    entries: mainLeaderboard.entries,
  },
};

// Add extra leaderboards
if (mainLeaderboard.extraLeaderboards) {
  mainLeaderboard.extraLeaderboards.forEach((lb: any) => {
    leaderboardsMap[lb.hackathonSlug] = {
      hackathonSlug: lb.hackathonSlug,
      updatedAt: lb.updatedAt,
      entries: lb.entries,
    };
  });
}

export const leaderboards = leaderboardsMap;

export const initialTeams: Team[] = teamsData as Team[];

// LocalStorage keys
const STORAGE_KEYS = {
  HACKATHONS: 'hackathons_data',
  TEAMS: 'teams_data',
  LEADERBOARDS: 'leaderboards_data',
  TEAM_INVITES: 'team_invites_data',
  TEAM_MEMBERS: 'team_members_data',
  MY_TEAMS: 'my_teams_data',
  SUBMISSIONS: 'submissions_data',
};

// Data management functions
export function getHackathons(): Hackathon[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.HACKATHONS);
    return stored ? JSON.parse(stored) : initialHackathons;
  } catch {
    return initialHackathons;
  }
}

export function getHackathonDetail(slug: string): HackathonDetail | undefined {
  return hackathonDetails[slug];
}

export function getLeaderboard(slug: string): Leaderboard | undefined {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.LEADERBOARDS);
    const data = stored ? JSON.parse(stored) : leaderboards;
    return data[slug];
  } catch {
    return leaderboards[slug];
  }
}

export function getTeams(hackathonSlug?: string): Team[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TEAMS);
    const allTeams: Team[] = stored ? JSON.parse(stored) : initialTeams;
    
    if (hackathonSlug) {
      return allTeams.filter(team => team.hackathonSlug === hackathonSlug);
    }
    
    return allTeams;
  } catch {
    const allTeams = initialTeams;
    if (hackathonSlug) {
      return allTeams.filter(team => team.hackathonSlug === hackathonSlug);
    }
    return allTeams;
  }
}

export function saveTeam(team: Team): void {
  try {
    const teams = getTeams();
    const existingIndex = teams.findIndex(t => t.teamCode === team.teamCode);
    
    if (existingIndex >= 0) {
      teams[existingIndex] = team;
    } else {
      teams.push(team);
    }
    
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
  } catch (error) {
    console.error('Failed to save team:', error);
  }
}

export function deleteTeam(teamCode: string): void {
  try {
    const teams = getTeams();
    const filtered = teams.filter(t => t.teamCode !== teamCode);
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete team:', error);
  }
}

// Team Invite management functions
export function getTeamInvites(hackathonSlug?: string): TeamInvite[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TEAM_INVITES);
    const allInvites: TeamInvite[] = stored ? JSON.parse(stored) : [];
    
    if (hackathonSlug) {
      return allInvites.filter(invite => invite.hackathonSlug === hackathonSlug);
    }
    
    return allInvites;
  } catch {
    return [];
  }
}

export function createTeamInvite(invite: TeamInvite): void {
  try {
    const invites = getTeamInvites();
    invites.push(invite);
    localStorage.setItem(STORAGE_KEYS.TEAM_INVITES, JSON.stringify(invites));
  } catch (error) {
    console.error('Failed to create team invite:', error);
  }
}

export function updateTeamInviteStatus(
  inviteId: string,
  status: 'accepted' | 'rejected'
): void {
  try {
    const invites = getTeamInvites();
    const invite = invites.find(i => i.inviteId === inviteId);
    
    if (invite) {
      invite.status = status;
      invite.respondedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.TEAM_INVITES, JSON.stringify(invites));
    }
  } catch (error) {
    console.error('Failed to update team invite status:', error);
  }
}

export function getTeamInvitesByTeam(teamCode: string): TeamInvite[] {
  try {
    const invites = getTeamInvites();
    return invites.filter(invite => invite.teamCode === teamCode);
  } catch {
    return [];
  }
}

// Team Member management functions
export function getTeamMembers(teamCode: string): TeamMember[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TEAM_MEMBERS);
    const allMembers: TeamMember[] = stored ? JSON.parse(stored) : [];
    return allMembers.filter(member => member.teamCode === teamCode);
  } catch {
    return [];
  }
}

export function addTeamMember(member: TeamMember): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TEAM_MEMBERS);
    const members: TeamMember[] = stored ? JSON.parse(stored) : [];
    
    // 중복 체크
    const exists = members.some(
      m => m.userId === member.userId && m.teamCode === member.teamCode
    );
    
    if (!exists) {
      members.push(member);
      localStorage.setItem(STORAGE_KEYS.TEAM_MEMBERS, JSON.stringify(members));
    }
  } catch (error) {
    console.error('Failed to add team member:', error);
  }
}

export function removeTeamMember(teamCode: string, userId: string): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TEAM_MEMBERS);
    const members: TeamMember[] = stored ? JSON.parse(stored) : [];
    const filtered = members.filter(
      m => !(m.teamCode === teamCode && m.userId === userId)
    );
    localStorage.setItem(STORAGE_KEYS.TEAM_MEMBERS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to remove team member:', error);
  }
}

// My Team management functions
export function getMyTeams(hackathonSlug?: string): MyTeamInfo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MY_TEAMS);
    const myTeams: MyTeamInfo[] = stored ? JSON.parse(stored) : [];
    
    if (hackathonSlug) {
      return myTeams.filter(team => team.hackathonSlug === hackathonSlug);
    }
    
    return myTeams;
  } catch {
    return [];
  }
}

export function addMyTeam(teamInfo: MyTeamInfo): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MY_TEAMS);
    const myTeams: MyTeamInfo[] = stored ? JSON.parse(stored) : [];
    
    // 같은 해커톤에 이미 팀이 있으면 제거 (한 해커톤당 하나의 팀만)
    const filtered = myTeams.filter(
      team => team.hackathonSlug !== teamInfo.hackathonSlug
    );
    
    filtered.push(teamInfo);
    localStorage.setItem(STORAGE_KEYS.MY_TEAMS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to add my team:', error);
  }
}

export function removeMyTeam(hackathonSlug: string): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MY_TEAMS);
    const myTeams: MyTeamInfo[] = stored ? JSON.parse(stored) : [];
    const filtered = myTeams.filter(team => team.hackathonSlug !== hackathonSlug);
    localStorage.setItem(STORAGE_KEYS.MY_TEAMS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to remove my team:', error);
  }
}

// Submission types
export interface Submission {
  id: string;
  hackathonSlug: string;
  fileName: string;
  fileSize: string;
  notes: string;
  submittedAt: string;
}

// Submission management functions
export function getSubmissions(hackathonSlug: string): Submission[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    const allSubmissions: Submission[] = stored ? JSON.parse(stored) : [];
    return allSubmissions
      .filter(s => s.hackathonSlug === hackathonSlug)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  } catch {
    return [];
  }
}

export function addSubmission(submission: Submission): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    const allSubmissions: Submission[] = stored ? JSON.parse(stored) : [];
    allSubmissions.push(submission);
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(allSubmissions));
  } catch (error) {
    console.error('Failed to add submission:', error);
  }
}

export function deleteSubmission(id: string): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    const allSubmissions: Submission[] = stored ? JSON.parse(stored) : [];
    const filtered = allSubmissions.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete submission:', error);
  }
}