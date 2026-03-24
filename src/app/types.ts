// Hackathon types
export interface Hackathon {
  slug: string;
  title: string;
  status: 'upcoming' | 'ongoing' | 'ended';
  tags: string[];
  thumbnailUrl: string;
  period: {
    timezone: string;
    startAt: string;
    submissionDeadlineAt: string;
    endAt: string;
  };
  links: {
    detail: string;
    rules: string;
    faq: string;
  };
  dataAvailable?: boolean;
  participantCount?: number;
}

// Hackathon Detail types
export interface HackathonDetail {
  slug: string;
  title: string;
  sections: {
    overview: {
      summary: string;
      teamPolicy: {
        allowSolo: boolean;
        maxTeamSize: number;
      };
    };
    info: {
      notice: string[];
      links: {
        rules: string;
        faq: string;
      };
    };
    eval: {
      metricName: string;
      description: string;
      scoreSource?: string;
      scoreDisplay?: {
        label: string;
        breakdown: Array<{
          key: string;
          label: string;
          weightPercent: number;
        }>;
      };
      limits?: {
        maxRuntimeSec?: number;
        maxSubmissionsPerDay?: number;
      };
    };
    schedule: {
      timezone: string;
      milestones: Array<{
        name: string;
        at: string;
      }>;
    };
    prize?: {
      items: Array<{
        place: string;
        amountKRW: number;
      }>;
    };
    teams: {
      campEnabled: boolean;
      listUrl: string;
    };
    submit: {
      allowedArtifactTypes: string[];
      submissionUrl: string;
      guide: string[];
      submissionItems?: Array<{
        key: string;
        title: string;
        format: string;
      }>;
    };
    leaderboard: {
      publicLeaderboardUrl: string;
      note: string;
    };
    dataset?: {
      available: boolean;
      description?: string;
      files?: Array<{
        name: string;
        description: string;
        format: string;
        size: string;
        downloadUrl: string;
      }>;
      updatedAt?: string;
      note?: string;
    };
  };
}

// Leaderboard types
export interface LeaderboardEntry {
  rank: number;
  teamName: string;
  score: number;
  submittedAt: string;
  scoreBreakdown?: {
    participant: number;
    judge: number;
  };
  artifacts?: {
    webUrl?: string;
    pdfUrl?: string;
    planTitle?: string;
  };
}

export interface Leaderboard {
  hackathonSlug: string;
  updatedAt: string;
  entries: LeaderboardEntry[];
}

// Team types
export interface Team {
  teamCode: string;
  hackathonSlug: string;
  name: string;
  isOpen: boolean;
  memberCount: number;
  lookingFor: string[];
  intro: string;
  contact: {
    type: string;
    url: string;
  };
  createdAt: string;
}

// Team Invite types
export interface TeamInvite {
  inviteId: string;
  teamCode: string;
  teamName: string;
  hackathonSlug: string;
  hackathonTitle: string;
  invitedBy: string; // 초대한 사람
  invitedUser: string; // 초대받은 사람 (현재 로그인한 사용자)
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  respondedAt?: string;
}

// Team Member types
export interface TeamMember {
  userId: string;
  username: string;
  teamCode: string;
  role: 'leader' | 'member';
  skills: string[];
  joinedAt: string;
}

// My Team Info
export interface MyTeamInfo {
  hackathonSlug: string;
  teamCode: string;
  teamName: string;
  role: 'leader' | 'member';
  joinedAt: string;
}