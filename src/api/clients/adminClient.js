import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

import { ADMIN_AUTH_STORAGE_KEY } from '../core/constants';

const adminClient = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
});

export const supabaseAdmin = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
  auth: { storageKey: ADMIN_AUTH_STORAGE_KEY },
});

export default adminClient;
