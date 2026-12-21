export interface PublicProfileData {
  userProfile?: {
    username?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
  } | null;
  socialMediaProfiles?: Array<{
    username?: string | null;
    description?: string | null;
    profileId?: string | null;
    registeredSocialMediaId?: string | null;
  } | null> | null;
  gameProfiles?: Array<{
    gameName?: string | null;
    gameId?: string | null;
    profileId?: string | null;
    url?: string | null;
  } | null> | null;
}
