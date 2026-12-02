// ---------------------------------------------------------------
// Push-notification token sent with login.
// DUMMY placeholder - replace the value with the real FCM token
// (or read it from your env / Firebase SDK) when you have it.
// ---------------------------------------------------------------
export const DEVICE_CONFIG = {
  fcmToken: "dummy_fcm_token_replace_me",
};

// Returns only the fields that have a value, ready to merge into a payload
export function getDevicePayload() {
  return Object.fromEntries(
    Object.entries(DEVICE_CONFIG).filter(([, v]) => !!v),
  );
}
