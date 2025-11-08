import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem('election_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (email, password, role) => {
    // Mock authentication
    if (role === 'voter' && email === 'voter@example.com' && password === 'password') {
      const newUser = {
        id: '1',
        name: 'John Doe',
        email,
        role: 'voter',
        hasVoted: false,
        isVerified: false,
      };
      setUser(newUser);
      localStorage.setItem('election_user', JSON.stringify(newUser));
      return true;
    } else if (role === 'admin' && email === 'admin@example.com' && password === 'admin123') {
      const newUser = {
        id: '2',
        name: 'Admin User',
        email,
        role: 'admin',
      };
      setUser(newUser);
      localStorage.setItem('election_user', JSON.stringify(newUser));
      return true;
    }

    // Check registered users from localStorage
    const registeredUsers = localStorage.getItem('registered_users');
    if (registeredUsers) {
      const users = JSON.parse(registeredUsers);
      const foundUser = users.find(
        (u) =>
          u.email.toLowerCase() === email.toLowerCase() &&
          u.password === password &&
          u.role === role
      );

      if (foundUser) {
        const loginUser = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          role: foundUser.role,
          hasVoted: foundUser.hasVoted || false,
          isVerified: foundUser.isVerified || false,
          voterId: foundUser.voterId,
          phoneNumber: foundUser.phoneNumber,
          verificationMethod: foundUser.verificationMethod,
          verifiedAt: foundUser.verifiedAt,
        };
        setUser(loginUser);
        localStorage.setItem('election_user', JSON.stringify(loginUser));
        return true;
      }
    }

    return false;
  };

  const register = async (name, email, password, role, voterId) => {
    const existingUsers = localStorage.getItem('registered_users');
    const users = existingUsers ? JSON.parse(existingUsers) : [];

    if (users.some((u) => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }

    if (role === 'voter' && voterId) {
      if (users.some((u) => u.voterId === voterId)) {
        return { success: false, error: 'Voter ID already registered' };
      }
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // not hashed in demo
      role,
      voterId: role === 'voter' ? voterId : undefined,
      hasVoted: false,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('registered_users', JSON.stringify(users));

    const loginUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      hasVoted: false,
    };
    setUser(loginUser);
    localStorage.setItem('election_user', JSON.stringify(loginUser));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('election_user');
  };

  const updateUser = (updates) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('election_user', JSON.stringify(updatedUser));

      const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
      const userIndex = registeredUsers.findIndex((u) => u.id === user.id);
      if (userIndex !== -1) {
        registeredUsers[userIndex] = {
          ...registeredUsers[userIndex],
          ...updates,
        };
        localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
      }
    }
  };

  // OTP functions
  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const sendOTP = async (phoneNumber) => {
    const otp = generateOTP();
    const otpData = {
      phoneNumber,
      otp,
      expiresAt: Date.now() + 300000, // 5 min
    };
    localStorage.setItem(`otp_${phoneNumber}`, JSON.stringify(otpData));

    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log(`📱 Mock OTP for ${phoneNumber}: ${otp}`); // For dev only

    return {
      success: true,
      message: 'OTP sent successfully',
      otp, // Demo only
    };
  };

  const verifyOTP = async (phoneNumber, otp) => {
    const storedOTP = localStorage.getItem(`otp_${phoneNumber}`);
    if (!storedOTP) {
      return { success: false, error: 'OTP expired or not found' };
    }

    const otpData = JSON.parse(storedOTP);
    if (Date.now() > otpData.expiresAt) {
      localStorage.removeItem(`otp_${phoneNumber}`);
      return { success: false, error: 'OTP expired' };
    }

    if (otpData.otp !== otp) {
      return { success: false, error: 'Invalid OTP' };
    }

    localStorage.removeItem(`otp_${phoneNumber}`);
    return { success: true, message: 'OTP verified successfully' };
  };

  const verifyIdentity = async (data) => {
    const { method, idNumber, phoneNumber, age } = data;
    await new Promise((resolve) => setTimeout(resolve, 2000));

    if (method === 'aadhaar') {
      if (idNumber.length !== 12 || !/^\d{12}$/.test(idNumber)) {
        return { success: false, error: 'Invalid Aadhaar number' };
      }
      if (age && age < 18) {
        return { success: false, error: 'You must be 18 years or older to vote', age };
      }
    } else if (method === 'voter-id') {
      if (idNumber.length !== 10 || !/^[A-Z0-9]{10}$/.test(idNumber)) {
        return { success: false, error: 'Invalid Voter ID' };
      }
    }

    const verifiedData = {
      name: user?.name || 'Verified User',
      voterId: idNumber,
      phoneNumber,
      verifiedAt: new Date().toISOString(),
      method,
    };

    if (user) {
      const updatedUser = {
        ...user,
        isVerified: true,
        verificationMethod: method,
        voterId: idNumber,
        phoneNumber,
        verifiedAt: verifiedData.verifiedAt,
      };
      setUser(updatedUser);
      localStorage.setItem('election_user', JSON.stringify(updatedUser));
    }

    const verifications = JSON.parse(localStorage.getItem('verifications') || '[]');
    verifications.push(verifiedData);
    localStorage.setItem('verifications', JSON.stringify(verifications));

    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const userIndex = registeredUsers.findIndex((u) => u.id === user?.id);
    if (userIndex !== -1) {
      registeredUsers[userIndex] = {
        ...registeredUsers[userIndex],
        isVerified: true,
        verificationMethod: method,
        voterId: idNumber,
        phoneNumber,
        verifiedAt: verifiedData.verifiedAt,
      };
      localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
    }

    return {
      success: true,
      ...verifiedData,
      age: age || null,
    };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUser,
        sendOTP,
        verifyOTP,
        verifyIdentity,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
