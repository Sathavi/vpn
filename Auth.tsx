import React, { useState } from 'react';
import { User, Role, Department, ROLES, DEPARTMENTS } from '../types';
import { loginUser, findUserById, registerUserWithEmailNotification } from '../services/db';
import { User as UserIcon, Lock, ChevronLeft, ShieldCheck, Check, KeyRound, Mail, Loader2, Info } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [view, setView] = useState<'LOGIN' | 'REGISTER' | 'FORGOT' | 'EMAIL_SENT'>('LOGIN');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [error, setError] = useState('');
  
  // Login State
  const [loginId, setLoginId] = useState(''); // Stores Employee ID for normal users
  const [loginName, setLoginName] = useState(''); // Stores Full Name for Admin
  const [loginPass, setLoginPass] = useState('');

  // Register State (Employees/Interns)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirmPass, setRegConfirmPass] = useState('');
  const [regRole, setRegRole] = useState<Role>(Role.INTERN);
  const [regDept, setRegDept] = useState<Department>(Department.HR);

  const [isRegistering, setIsRegistering] = useState(false);
  const [generatedId, setGeneratedId] = useState<string | null>(null);

  const handleAdminLogin = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      
      const pinCode = loginPass.trim();
      
      if (pinCode.length !== 4 || isNaN(Number(pinCode))) {
         setError('Please enter a valid 4-digit PIN.');
         return;
      }

      const internalPassword = `/admin${pinCode}`;
      const correctPassword = `/admin3456`; // Default PIN is 3456

      if (internalPassword === correctPassword) {
          const adminUser: User = {
              id: 'ADZ-ADMIN',
              fullName: loginName || 'Super Admin',
              email: 'admin@adz4needz.com',
              password: internalPassword,
              phone: '0000000000',
              role: Role.MENTOR,
              department: Department.NONE
          };
          
          loginUser(adminUser);
          onLogin(adminUser);
      } else {
          setError('Invalid Access PIN.');
      }
  };

  const handleEmployeeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const user = findUserById(loginId.trim());
    if (user && user.password === loginPass) {
      if (user.role === Role.MENTOR) {
         setError('Please use the Super Admin login tab.');
         return;
      }
      loginUser(user);
      onLogin(user);
    } else {
      setError('Invalid Employee ID or Password');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // 1. Password Match
    if (regPass !== regConfirmPass) {
        setError('Passwords do not match.');
        return;
    }

    // 2. Email Validation
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(regEmail)) {
        setError('Invalid Email format. Example: user123@gmail.com');
        return;
    }

    // 3. Phone Validation
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(regPhone)) {
        setError('Phone number must be exactly 10 integers.');
        return;
    }

    setIsRegistering(true);

    try {
        const result = await registerUserWithEmailNotification(
            regName,
            regEmail,
            regPhone,
            regPass,
            regRole,
            regDept
        );

        if (result.success && result.id) {
            setGeneratedId(result.id);
            setView('EMAIL_SENT');
            // Clear form
            setRegName('');
            // Keep email for display
            // setRegEmail(''); 
            setRegPhone('');
            setRegPass('');
            setRegConfirmPass('');
        } else {
            setError(result.message || 'Registration failed.');
        }
    } catch (err) {
        setError('System error during registration.');
        console.error(err);
    } finally {
        setIsRegistering(false);
    }
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Simulation: A password reset link has been sent to your email.');
    setView('LOGIN');
  };

  // --- View: Registration / Email Success ---
  if (view === 'EMAIL_SENT') {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center transform transition-all scale-100 relative">
                  <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
                      <Mail className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Check Your Inbox!</h2>
                  <p className="text-gray-600 mb-6 text-sm leading-relaxed">
                      We have sent an email to <span className="font-bold text-gray-800">{regEmail}</span> containing your unique Employee ID.
                  </p>
                  
                  {/* --- MOCK EMAIL PREVIEW FOR DEMO --- */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-left mb-6 text-sm shadow-inner relative group">
                      <div className="absolute top-2 right-2 opacity-50">
                        <Info className="w-4 h-4 text-blue-500" />
                      </div>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Simulation: Email Content</p>
                      <div className="space-y-1">
                          <p><span className="font-semibold text-gray-700">From:</span> admin@adz4needz.com</p>
                          <p><span className="font-semibold text-gray-700">Subject:</span> Welcome to ADZ4NEEDZ</p>
                          <hr className="my-2 border-gray-200"/>
                          <p className="text-gray-600">Hello {regName || 'User'},</p>
                          <p className="text-gray-600">Your generated Employee ID is:</p>
                          <p className="text-2xl font-mono font-bold text-blue-600 my-2">{generatedId}</p>
                          <p className="text-gray-600">Please use this ID and your password to login.</p>
                      </div>
                  </div>

                  <button 
                    onClick={() => {
                        setLoginId(generatedId || ''); 
                        setGeneratedId(null);
                        setView('LOGIN');
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-blue-200"
                  >
                      Proceed to Login
                  </button>
              </div>
          </div>
      )
  }

  // --- View: Login ---
  if (view === 'LOGIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-fade-in">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 text-center border-b border-gray-100">
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700 tracking-tight">
                ADZ4NEEDZ
            </h1>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-2">Workforce Management Portal</p>
          </div>
          
          <div className="p-8 pt-6">
            {/* Tab Switcher */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-8">
                <button 
                    onClick={() => { setIsAdminLogin(false); setLoginId(''); setLoginPass(''); setError(''); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all duration-200 ${!isAdminLogin ? 'bg-white text-blue-700 shadow-md transform scale-100' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <UserIcon className="w-4 h-4" /> Employee
                </button>
                <button 
                    onClick={() => { setIsAdminLogin(true); setLoginName(''); setLoginPass(''); setError(''); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all duration-200 ${isAdminLogin ? 'bg-white text-purple-700 shadow-md transform scale-100' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <ShieldCheck className="w-4 h-4" /> Super Admin
                </button>
            </div>

            {/* --- ADMIN LOGIN FORM --- */}
            {isAdminLogin ? (
                <form onSubmit={handleAdminLogin} className="space-y-6 animate-fade-in">
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 mb-3">
                            <ShieldCheck className="w-6 h-6 text-purple-600" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800">Mentor Login</h3>
                        <p className="text-xs text-gray-400">Restricted Access • Enter 4-Digit Code</p>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                        <input 
                            type="text" 
                            value={loginName}
                            onChange={(e) => setLoginName(e.target.value)}
                            className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-purple-500 outline-none transition"
                            placeholder="Enter your name"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Access PIN</label>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                            <input 
                                type="password" 
                                value={loginPass}
                                onChange={(e) => {
                                    // Allow only numbers and max 4 digits
                                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                    setLoginPass(val);
                                }}
                                className="pl-10 w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-purple-500 outline-none transition tracking-widest font-mono text-lg"
                                placeholder="----"
                                inputMode="numeric"
                                pattern="\d{4}"
                                required
                            />
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1 text-right">Contact IT for PIN if lost</p>
                    </div>
                    {error && <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-100 font-medium">{error}</div>}
                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-purple-200 transition transform hover:-translate-y-0.5">
                        Access Dashboard
                    </button>
                </form>
            ) : (
                // --- EMPLOYEE LOGIN FORM ---
                <form onSubmit={handleEmployeeLogin} className="space-y-6 animate-fade-in">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Employee ID</label>
                        <div className="relative">
                            <UserIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                            <input 
                            type="text" 
                            value={loginId}
                            onChange={(e) => setLoginId(e.target.value)}
                            className="pl-10 w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition"
                            placeholder="e.g. ADZ-INT-1234"
                            required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                            <input 
                                type="password" 
                                value={loginPass}
                                onChange={(e) => setLoginPass(e.target.value)}
                                className="pl-10 w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <div className="text-right mt-2">
                            <button type="button" onClick={() => setView('FORGOT')} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Forgot password?</button>
                        </div>
                    </div>

                    {error && <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-100 font-medium">{error}</div>}
                    
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 transition transform hover:-translate-y-0.5">
                        Sign In
                    </button>
                </form>
            )}

            {!isAdminLogin && (
                <div className="mt-8 text-center pt-6 border-t border-gray-100">
                    <p className="text-gray-500 text-sm">Don't have an account?</p>
                    <button onClick={() => { setView('REGISTER'); setError(''); }} className="mt-2 text-blue-600 font-bold hover:text-blue-800 transition">
                        Register Now
                    </button>
                </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- View: Register ---
  if (view === 'REGISTER') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8 my-8 relative animate-fade-in">
          {isRegistering && (
             <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl animate-fade-in">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-gray-800 font-bold text-lg">Creating Secure Profile...</p>
                <p className="text-gray-500 text-sm mt-1">Sending credentials to your email</p>
             </div>
          )}

          <div className="flex items-center mb-6">
            <button onClick={() => setView('LOGIN')} className="text-gray-400 hover:text-gray-700 mr-4 p-2 hover:bg-gray-100 rounded-full transition">
               <ChevronLeft className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-gray-800">Join ADZ4NEEDZ</h2>
          </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                  <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none" placeholder="John Doe" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone No</label>
                  <input type="tel" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none" placeholder="9876543210" required />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email ID</label>
                <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none" placeholder="john@example.com" required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
                  <input type="password" value={regPass} onChange={(e) => setRegPass(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none" placeholder="Create password" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Confirm Password</label>
                  <input type="password" value={regConfirmPass} onChange={(e) => setRegConfirmPass(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none" placeholder="Confirm password" required />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Role</label>
                <select value={regRole} onChange={(e) => setRegRole(e.target.value as Role)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none bg-white">
                    {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>

              {regRole === Role.INTERN && (
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Department</label>
                  <select value={regDept} onChange={(e) => setRegDept(e.target.value as Department)} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none bg-white">
                    {DEPARTMENTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
              )}

              {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg font-medium">{error}</div>}

              <button type="submit" disabled={isRegistering} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition duration-200 mt-4 shadow-lg shadow-blue-200 disabled:opacity-50">
                Register & Get ID
              </button>
            </form>
        </div>
      </div>
    );
  }

  // --- View: Forgot Password (Simulation) ---
  if (view === 'FORGOT') {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Reset Password</h2>
                <p className="text-gray-500 mb-6">Enter your email to receive reset instructions.</p>
                <form onSubmit={handleForgot} className="space-y-4">
                    <input type="email" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 outline-none" placeholder="Email Address" required />
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition">Send Link</button>
                    <button type="button" onClick={() => setView('LOGIN')} className="text-gray-500 text-sm hover:text-gray-800">Back to Login</button>
                </form>
            </div>
          </div>
      )
  }

  return null;
};