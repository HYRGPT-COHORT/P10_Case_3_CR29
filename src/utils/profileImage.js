/**
 * Profile Image Utility
 * 
 * Handles profile image URL resolution and fallback logic.
 * Supports absolute URLs, relative asset paths, and data URIs.
 * Provides error handling to display default avatar on broken image links.
 */

const ASSET_BASE = "http://localhost:8081/";

export const AVATAR_FALLBACK =
  // "https://static.vecteezy.com/system/resources/previews/036/280/651/large_2x/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-illustration-vector.jpg";
  `${ASSET_BASE}default-image.jpg`;



export const resolveProfileImage = (profile) => {

  const trimmedProfile = String(profile).trim();
  if (!trimmedProfile) return AVATAR_FALLBACK;

  if (/^https?:\/\//i.test(trimmedProfile) || trimmedProfile.startsWith("data:image/")) {
    return trimmedProfile;
  }

  return `${ASSET_BASE}${trimmedProfile.replace(/^\/+/, "")}`;
};

export const handleProfileImageError = (event) => {
  if (event?.currentTarget?.src !== AVATAR_FALLBACK) {
    event.currentTarget.src = AVATAR_FALLBACK;
  }
};