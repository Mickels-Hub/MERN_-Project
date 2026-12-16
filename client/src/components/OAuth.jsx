import { GoogleAuthProvider, getAuth, signInWithPopup } from 'firebase/auth';
import { app } from '../firebase';
import { useDispatch } from 'react-redux';
import { signInSuccess } from '../redux/user/userSlice';
import { useNavigate } from 'react-router-dom';

export default function OAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleGoogleClick = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      const auth = getAuth(app);
      const result = await signInWithPopup(auth, provider);

      const highResPhoto = result.user.photoURL
        ? result.user.photoURL.replace('=s96-c', '=s400-c')
        : '';

      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: result.user.displayName,
          email: result.user.email,
          photo: highResPhoto,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.success === false || !data.email) {
        console.error('Google sign-in backend error:', data.message || res.status);
        alert(data.message || 'Google sign-in failed on the server. Please try Again!.');
        return;
      }

      dispatch(signInSuccess(data));
      navigate(data.isAdmin ? '/admin' : '/');
    } catch (error) {
      console.error('Could not sign in with Google:', error);
    }
  };

  return (
    <button
      onClick={handleGoogleClick}
      type="button"
      className="bg-[#13865D] text-white p-3 rounded-lg uppercase font-semibold hover:opacity-95 transition flex items-center justify-center gap-2"
    >
      Continue with Google
    </button>
  );
}