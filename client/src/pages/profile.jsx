import { useSelector, useDispatch } from 'react-redux';
import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
} from '../redux/user/userSlice';

const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2313865D'><circle cx='12' cy='12' r='12' fill='%23E6F4EA'/><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

export default function Profile() {
  const { currentUser } = useSelector((state) => state.user);
  const fileRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState(null);
  const [formData, setFormData] = useState({});
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    if (file) {
      handleFileUpload(file);
    }
  }, [file]);

  const handleFileUpload = (file) => {
    setFilePerc(0);
    setFileUploadError(false);

    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB limit
    if (file.size > MAX_FILE_SIZE) {
      setFileUploadError('Image must be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadstart = () => {
      setFilePerc(30);
    };

    reader.onload = () => {
      setFilePerc(100);
      setFormData((prev) => ({
        ...prev,
        avatar: reader.result,
      }));
    };

    reader.onerror = () => {
      setFileUploadError(true);
    };
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }
      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  };

  // 1. SIGN OUT HANDLER WITH CONFIRMATION WINDOW
  const handleSignOut = async () => {
    const confirmSignOut = window.confirm('Are you sure you want to sign out?');
    if (!confirmSignOut) return; // Stop if user clicks Cancel

    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout', {
        method: 'GET',
        credentials: 'include',
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok || data.success === false) {
        dispatch(signOutUserFailure(data.message || 'Sign out failed'));
      }
    } catch (error) {
      dispatch(signOutUserFailure(error.message));
    } finally {
      dispatch(signOutUserSuccess());
      navigate('/sign-in');
    }
  };

  const handleDeleteUser = async () => {
    // 1. Pop up a confirmation dialog box
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );

    // 2. If the user clicks "Cancel", stop the function right there
    if (!confirmed) {
      return;
    }

    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  return (
    <div className="min-h-screen py-10 flex flex-col items-center justify-center bg-slate-100">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        {fileUploadError && (
          <span className="text-red-700 text-sm block text-center mb-3 font-medium">
            {fileUploadError}
          </span>
        )}

        {/* Dark Top Banner */}
        <div className="bg-slate-900 h-36 relative flex justify-center">
          <input
            onChange={(e) => {
              const selectedFile = e.target.files[0];
              const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB limit
              if (selectedFile && selectedFile.size > MAX_FILE_SIZE) {
                setFileUploadError(
                  'Image is too large! Please select an image under 2MB.'
                );
                return;
              }
              setFileUploadError(null);
              setFile(selectedFile);
            }}
            type="file"
            ref={fileRef}
            hidden
            accept="image/*"
          />

          {/* Profile Picture Overlay */}
          <div className="absolute -bottom-12 group cursor-pointer">
            <div className="relative w-24 h-24">
              <img
                onClick={() => fileRef.current.click()}
                src={
                  formData.avatar || currentUser?.avatar || DEFAULT_AVATAR
                }
                alt={currentUser?.username || 'profile'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_AVATAR;
                }}
                className="rounded-full h-24 w-24 object-cover ring-4 ring-white shadow-md group-hover:opacity-85 transition"
              />
              <div
                onClick={() => fileRef.current.click()}
                className="absolute bottom-0 right-0 bg-slate-900 text-white p-2 rounded-full shadow-md hover:scale-110 transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.827 6.175A2.31 2.31 0 0 1 9.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-2.359-1.055L15.91 4.5H8.09l-.263.502Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="pt-14 pb-8 px-8">
          {/* Upload Status Feedback */}
          <div className="text-center mb-3 min-h-5">
            {filePerc > 0 && filePerc < 100 ? (
              <span className="text-slate-600 text-xs font-semibold">
                Uploading: {filePerc}%
              </span>
            ) : filePerc === 100 ? (
              <span className="text-emerald-600 text-xs font-semibold">
                Image uploaded successfully!
              </span>
            ) : null}
          </div>

          {/* User Info Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
              {currentUser?.username}
            </h2>
            <span className="inline-block bg-emerald-100 text-emerald-600 text-xs font-semibold px-3 py-1 rounded-full mt-2">
              Verified Account
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Username Input */}
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </span>
              <input
                type="text"
                placeholder="username"
                defaultValue={currentUser?.username}
                id="username"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
                onChange={handleChange}
              />
            </div>

            {/* Email Input */}
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </span>
              <input
                type="email"
                placeholder="email"
                defaultValue={currentUser?.email}
                id="email"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
                onChange={handleChange}
              />
            </div>

            {/* Password Input */}
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </span>
              <input
                type="password"
                placeholder="New Password"
                id="password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
                onChange={handleChange}
              />
            </div>

            {/* Submit Button INSIDE Form */}
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-bold rounded-xl py-3 mt-2 uppercase tracking-wider hover:bg-slate-800 transition"
            >
              Update Profile
            </button>

            {/* Restored Create Listing Button */}
            {/* ONLY render Create Listing for Admin accounts */}
            {currentUser && currentUser.isAdmin && (
              <Link
                to="/create-listing"
                className="bg-[#13865D] hover:bg-[#102A43] text-white font-semibold p-3 rounded-lg text-center uppercase tracking-wide transition-colors mt-3 block"
              >
                Create Listing
              </Link>
            )}
          </form>

          {/* Restored Delete Account and Sign Out Actions */}
          <div className="flex justify-between mt-5">
            <span
              onClick={handleDeleteUser}
              className="text-red-700 cursor-pointer hover:underline"
            >
              Delete Account
            </span>
            <span
              onClick={handleSignOut}
              className="text-red-700 cursor-pointer hover:underline"
            >
              Sign Out
            </span>
          </div>

          {updateSuccess && (
            <p className="text-emerald-600 mt-4 text-center font-semibold text-sm">
              User updated successfully!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}