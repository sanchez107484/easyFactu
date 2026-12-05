import { create } from 'zustand';
import { apiClient, setAccessToken, setRefreshToken, clearTokens } from '@/lib/api-client';
import { unwrapApiResponse } from '@/lib/api-response';
import { readSignupAttribution } from '@/lib/signup-attribution';
import { trackSignUp } from '@/lib/analytics';
import type { User, Tenant, AccountType, AuthResponse } from '@easyfactura/shared-types';

// Definir localmente hasta que se resuelva la cache de VSCode
const TenantUserRole = {
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  ACCOUNTANT: 'ACCOUNTANT',
  VIEWER: 'VIEWER',
} as const;

type TenantUserRole = (typeof TenantUserRole)[keyof typeof TenantUserRole];

interface TenantWithRole {
  tenant: Tenant;
  role: TenantUserRole;
  isOwner: boolean;
}

interface AuthState {
  user: User | null;
  currentTenant: Tenant | null;
  tenants: TenantWithRole[];
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (email: string, password: string, tenantId?: string) => Promise<void>;
  register: (data: RegisterData) => Promise<{ autoLinkedClient?: { businessName: string } }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  switchTenant: (tenantId: string) => Promise<void>;
  updateCurrentTenant: (tenant: Tenant) => void;
  updateUser: (userData: Partial<Pick<User, 'firstName' | 'lastName' | 'emailVerified'>>) => void;
  /** Sync store from an AuthResponse already in memory — no extra HTTP round-trip. */
  setFromAuthResponse: (authData: AuthResponse) => void;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  businessName: string;
  nif: string;
  accountType: AccountType;
  referralId?: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  currentTenant: null,
  tenants: [],
  isAuthenticated: false,
  isLoading: false,

  login: async (email, password, tenantId) => {
    const response = await apiClient.post('/auth/login', { email, password });
    const authData = unwrapApiResponse<AuthResponse>(response);

    if (!authData.accessToken || !authData.refreshToken) {
      throw new Error('El servidor no devolvió los tokens necesarios');
    }

    setAccessToken(authData.accessToken);
    setRefreshToken(authData.refreshToken);

    set({
      user: authData.user,
      currentTenant: authData.currentTenant,
      tenants: authData.tenants,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  register: async (registerData) => {
    const response = await apiClient.post('/auth/register', {
      ...registerData,
      attribution: readSignupAttribution(),
    });
    const authData = unwrapApiResponse<AuthResponse & { autoLinkedClient?: { businessName: string } }>(response);

    if (!authData.accessToken || !authData.refreshToken) {
      throw new Error('El servidor no devolvió los tokens necesarios');
    }

    setAccessToken(authData.accessToken);
    setRefreshToken(authData.refreshToken);
    void trackSignUp(registerData.accountType, registerData.email);

    set({
      user: authData.user,
      currentTenant: authData.currentTenant,
      tenants: authData.tenants,
      isAuthenticated: true,
      isLoading: false,
    });

    return { autoLinkedClient: authData.autoLinkedClient };
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Ignorar errores en logout
    } finally {
      clearTokens();
      set({
        user: null,
        currentTenant: null,
        tenants: [],
        isAuthenticated: false,
      });
    }
  },

  checkAuth: async () => {
    try {
      // Verificar si hay refresh token antes de intentar
      const refreshToken =
        typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

      if (!refreshToken) {
        set({
          user: null,
          currentTenant: null,
          tenants: [],
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }

      const response = await apiClient.get('/auth/me');
      const userData = unwrapApiResponse<
        User & {
          tenants: TenantWithRole[];
          lastActiveTenantId?: string;
          actingAsClient?: boolean;
          currentTenant?: Tenant;
        }
      >(response);

      // When the agency is impersonating a client the backend returns the impersonated
      // tenant directly as currentTenant (it's not in the user's own tenants list).
      // In the normal case we look it up from the tenants list by lastActiveTenantId.
      let resolvedCurrentTenant: Tenant | null;
      if (userData.actingAsClient && userData.currentTenant) {
        resolvedCurrentTenant = userData.currentTenant;
      } else {
        const currentTenantData =
          userData.tenants?.find(
            (t: TenantWithRole) => t.tenant.id === userData.lastActiveTenantId,
          ) || userData.tenants?.[0];
        resolvedCurrentTenant = currentTenantData?.tenant || null;
      }

      set({
        user: userData,
        currentTenant: resolvedCurrentTenant,
        tenants: userData.tenants || [],
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      // Si falla el checkAuth, limpiar todo
      clearTokens();
      set({
        user: null,
        currentTenant: null,
        tenants: [],
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  updateCurrentTenant: (tenant: Tenant) => {
    set((state) => ({
      currentTenant: tenant,
      tenants: state.tenants.map((t) => (t.tenant.id === tenant.id ? { ...t, tenant } : t)),
    }));
  },

  updateUser: (userData) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...userData } : null,
    }));
  },

  setFromAuthResponse: (authData) => {
    set({
      user: authData.user,
      currentTenant: authData.currentTenant,
      tenants: authData.tenants,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  switchTenant: async (tenantId: string) => {
    const response = await apiClient.post('/auth/switch-tenant', { tenantId });
    const authData = unwrapApiResponse<AuthResponse>(response);

    if (!authData.accessToken || !authData.refreshToken) {
      throw new Error('El servidor no devolvió los tokens necesarios');
    }

    setAccessToken(authData.accessToken);
    setRefreshToken(authData.refreshToken);

    set({
      currentTenant: authData.currentTenant,
    });
  },
}));
