// User authentication and management

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  picture?: string;
  provider?: 'email' | 'google';
}

interface StoredUser extends User {
  password?: string;
}

const STORAGE_KEYS = {
  USERS: 'users_data',
  CURRENT_USER: 'current_user',
};

export function register(email: string, password: string, name: string): { success: boolean; error?: string } {
  try {
    const users = getStoredUsers();
    
    // Check if user already exists
    if (users.some(u => u.email === email)) {
      return { success: false, error: '이미 등록된 이메일입니다.' };
    }

    const newUser: StoredUser = {
      id: `user-${Date.now()}`,
      email,
      password, // In production, this should be hashed
      name,
      createdAt: new Date().toISOString(),
      provider: 'email',
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    return { success: true };
  } catch (error) {
    return { success: false, error: '회원가입 중 오류가 발생했습니다.' };
  }
}

export function login(email: string, password: string): { success: boolean; error?: string; user?: User } {
  try {
    const users = getStoredUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { success: false, error: '이메일 또는 비밀번호가 올바르지 않습니다.' };
    }

    const userWithoutPassword: User = {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      picture: user.picture,
      provider: user.provider || 'email',
    };

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));

    return { success: true, user: userWithoutPassword };
  } catch (error) {
    return { success: false, error: '로그인 중 오류가 발생했습니다.' };
  }
}

export function googleLogin(googleUser: { email: string; name: string; picture?: string; sub: string }): { success: boolean; user?: User } {
  try {
    const users = getStoredUsers();
    let user = users.find(u => u.email === googleUser.email && u.provider === 'google');

    if (!user) {
      // Create new Google user
      const newUser: StoredUser = {
        id: `google-${googleUser.sub}`,
        email: googleUser.email,
        name: googleUser.name,
        picture: googleUser.picture,
        provider: 'google',
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      user = newUser;
    }

    const userWithoutPassword: User = {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      picture: user.picture,
      provider: 'google',
    };

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));

    return { success: true, user: userWithoutPassword };
  } catch (error) {
    return { success: false };
  }
}

export function logout(): void {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

export function getCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function getStoredUsers(): StoredUser[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Google OAuth configuration
export function getGoogleClientId(): string | null {
  // You can set this in localStorage for testing
  return localStorage.getItem('google_oauth_client_id') || null;
}

export function setGoogleClientId(clientId: string): void {
  localStorage.setItem('google_oauth_client_id', clientId);
}