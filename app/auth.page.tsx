// // app/auth-page.tsx
// "use client";

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import AuthContainer from '@/components/auth-container';
// import { loginOrSignupUser } from '@/lib/api-service';

// export default function AuthPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
//   const [errorMessage, setErrorMessage] = useState('');

//   // 🔹 Combined Login/Signup Handler
//   const handleLogin = async (email: string, password: string): Promise<boolean> => {
//     setLoading(true);
//     setErrorMessage('');
//     // --- DEBUGGING STEP: Add console.log here ---
//     console.log("AuthPage: Calling loginOrSignupUser with", { email, password });

//     try {
//       const result = await loginOrSignupUser(email, password);
//       console.log('Authentication successful:', result);
//       router.push('/dashboard'); 
//       return true;
//     } catch (error: any) {
//       console.error("Authentication failed in AuthPage:", error); // Log the error
//       setErrorMessage(error.message || "An unexpected error occurred during authentication.");
//       return false;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 🔹 Signup Handler (Placeholder)
//   const handleSignup = async (username: string, email: string, password: string): Promise<boolean> => {
//     console.warn("AuthContainer's signup handler was called, but the login API currently handles both.");
//     // --- DEBUGGING STEP: Add console.log here ---
//     console.log("AuthPage: Signup handler called for", { username, email, password });
//     return false;
//   };

//   return (
//     <div>
//       <AuthContainer onLogin={handleLogin} onSignup={handleSignup} />
      
//       {loading && (
//         <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
//           <p className="text-white text-lg">Processing...</p>
//         </div>
//       )}
      
//       {errorMessage && (
//         <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg z-50">
//           {errorMessage}
//         </div>
//       )}
//     </div>
//   );
// }
