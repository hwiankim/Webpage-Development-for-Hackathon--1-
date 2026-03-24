import { useState, useEffect } from 'react';
import { getGoogleClientId, setGoogleClientId } from '../auth';
import { Settings as SettingsIcon, Save, Info } from 'lucide-react';

export function Settings() {
  const [clientId, setClientIdState] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const currentId = getGoogleClientId();
    if (currentId) {
      setClientIdState(currentId);
    }
  }, []);

  const handleSave = () => {
    if (clientId.trim()) {
      setGoogleClientId(clientId.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      // Reload page to apply changes
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
          <SettingsIcon className="w-8 h-8" />
          설정
        </h1>
        <p className="text-gray-600">플랫폼 설정을 관리합니다.</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Google OAuth 설정</h2>

        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex gap-2">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-2">Google 로그인 설정 방법:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  <a
                    href="https://console.cloud.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Google Cloud Console
                  </a>
                  에 접속합니다.
                </li>
                <li>프로젝트를 생성하고 "사용자 인증 정보"로 이동합니다.</li>
                <li>"OAuth 2.0 클라이언트 ID"를 생성합니다.</li>
                <li>승인된 JavaScript 원본에 현재 도메인을 추가합니다.</li>
                <li>생성된 Client ID를 아래에 입력합니다.</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Google OAuth Client ID
            </label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientIdState(e.target.value)}
              placeholder="123456789-abcdefg.apps.googleusercontent.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Client ID는 브라우저 localStorage에 저장됩니다.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={!clientId.trim()}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            저장
          </button>

          {saved && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-sm text-green-700">
                설정이 저장되었습니다. 페이지를 새로고침합니다...
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>참고:</strong> Google OAuth Client ID 없이도 이메일 기반 로그인/회원가입은 정상적으로 사용 가능합니다.
          Google 로그인은 선택 사항입니다.
        </p>
      </div>
    </div>
  );
}
