export const projectURL = import.meta.env.VITE_SUPABASE_URL?.trim();
export const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const circlesConfigured = Boolean(projectURL && publicKey);
