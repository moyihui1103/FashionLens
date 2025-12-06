
import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface AuthModalProps {
  onLogin: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleGuestAccess = () => {
    onLogin({
      id: 'guest-' + Date.now(),
      name: '游客 (Guest)',
      role: 'guest'
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('请输入账号和密码');
      return;
    }

    // Mock Authentication Logic
    if (username.toLowerCase() === 'admin' && password === 'admin') {
      onLogin({
        id: 'admin-01',
        name: '管理员',
        role: 'admin'
      });
    } else {
      // Allow any other login as "Employee" for simulation
      onLogin({
        id: `emp-${username}`,
        name: username,
        role: 'employee'
      });
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password || !inviteCode) {
      setError('请填写所有字段');
      return;
    }

    if (inviteCode !== 'FASHION2024') {
      setError('公司邀请码错误');
      return;
    }

    onLogin({
      id: `emp-${username}`,
      name: username,
      role: 'employee'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-8 bg-gray-900 border-b border-gray-700 text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">FashionLens</h1>
          <p className="text-gray-400 text-sm">内部虚拟搭配预览系统</p>
        </div>

        {/* Content */}
        <div className="p-8 flex-1 flex flex-col">
          
          {/* Tabs */}
          <div className="flex bg-gray-700/50 rounded-lg p-1 mb-6">
            <button 
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'login' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              员工登录
            </button>
            <button 
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'register' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              新员工注册
            </button>
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 ml-1">用户名 / 姓名</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none"
                placeholder="请输入您的名字"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 ml-1">密码</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none"
                placeholder="******"
              />
            </div>

            {mode === 'register' && (
              <div className="animate-fadeIn">
                <label className="block text-xs text-purple-400 mb-1 ml-1 font-medium">公司邀请码</label>
                <input 
                  type="text" 
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full bg-gray-900 border border-purple-500/50 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none"
                  placeholder="请输入内部邀请码 (试用: FASHION2024)"
                />
              </div>
            )}

            {error && (
              <div className="text-red-400 text-sm bg-red-900/20 p-3 rounded-lg flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <button type="submit" className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg shadow-lg shadow-purple-900/40 transition-all mt-2">
              {mode === 'login' ? '登 录' : '创建账号'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-800 text-gray-500">或</span>
            </div>
          </div>

          <button 
            onClick={handleGuestAccess}
            className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-gray-300 font-medium rounded-lg transition-all flex items-center justify-center gap-2"
          >
            游客访问 (数据不保存)
          </button>

          {mode === 'login' && (
             <p className="text-xs text-center text-gray-500 mt-4">
               管理员演示账号: admin / admin
             </p>
          )}
        </div>
      </div>
    </div>
  );
};
