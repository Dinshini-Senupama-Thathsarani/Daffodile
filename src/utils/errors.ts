const messages: Record<string, string> = {
  'auth/invalid-email': 'That email address does not look right.',
  'auth/missing-email': 'Please enter your email address.',
  'auth/missing-password': 'Please enter your password.',
  'auth/user-not-found': 'No account found with that email.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Choose a password with at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection. Check your network and try again.',
  'auth/requires-recent-login': 'Please confirm your password and try again.',
  'permission-denied': 'You do not have permission to do that. Check the Firestore rules.',
  unavailable: 'Cannot reach the server right now. Check your connection.',
}

/** Turns Firebase error objects into short, friendly messages. */
export function friendlyError(error: unknown): string {
  const code = (error as { code?: string })?.code
  if (code && messages[code]) return messages[code]
  if (code) {
    const short = code.split('/').pop()
    if (short && messages[short]) return messages[short]
  }
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Please try again.'
}
