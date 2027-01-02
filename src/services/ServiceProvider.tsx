import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { AttendanceService } from './attendance.service';
import { AuthService } from './auth.service';
import { DojoRequirementsService } from './dojoRequirements.service';
import { HierarchyService } from './hierarchy.service';
import { HttpClient, type IHttpClient } from './httpClient';
import { ManpowerRequirementsService } from './manpowerRequirements.service';
import { RolesService } from './roles.service';
import { TrainingService } from './training.service';
import { UsersService } from './users.service';
import { WorkersService } from './workers.service';

export interface ServiceContainer {
  httpClient: IHttpClient;
  authService: AuthService;
  dojoRequirementsService: DojoRequirementsService;
  manpowerRequirementsService: ManpowerRequirementsService;
  hierarchyService: HierarchyService;
  usersService: UsersService;
  rolesService: RolesService;
  workersService: WorkersService;
  trainingService: TrainingService;
  attendanceService: AttendanceService;
}

export function createServiceContainer(
  overrides?: Partial<ServiceContainer>
): ServiceContainer {
  const httpClient = overrides?.httpClient ?? new HttpClient();

  return {
    httpClient,
    authService: overrides?.authService ?? new AuthService(httpClient),
    dojoRequirementsService:
      overrides?.dojoRequirementsService ??
      new DojoRequirementsService(httpClient),
    manpowerRequirementsService:
      overrides?.manpowerRequirementsService ??
      new ManpowerRequirementsService(httpClient),
    hierarchyService:
      overrides?.hierarchyService ?? new HierarchyService(httpClient),
    usersService: overrides?.usersService ?? new UsersService(httpClient),
    rolesService: overrides?.rolesService ?? new RolesService(httpClient),
    workersService: overrides?.workersService ?? new WorkersService(httpClient),
    trainingService:
      overrides?.trainingService ?? new TrainingService(httpClient),
    attendanceService:
      overrides?.attendanceService ?? new AttendanceService(httpClient),
  };
}

const ServiceContext = createContext<ServiceContainer | undefined>(undefined);

interface ServiceProviderProps {
  services?: Partial<ServiceContainer>;
  children: ReactNode;
}

export function ServiceProvider({ services, children }: ServiceProviderProps) {
  const container = useMemo(
    () => createServiceContainer(services),
    [services]
  );

  return (
    <ServiceContext.Provider value={container}>
      {children}
    </ServiceContext.Provider>
  );
}

export function useServices(): ServiceContainer {
  const ctx = useContext(ServiceContext);
  if (!ctx) {
    throw new Error('useServices must be used within a ServiceProvider');
  }
  return ctx;
}

export function useAuthService(): AuthService {
  return useServices().authService;
}

export function useDojoRequirementsService(): DojoRequirementsService {
  return useServices().dojoRequirementsService;
}

export function useManpowerRequirementsService(): ManpowerRequirementsService {
  return useServices().manpowerRequirementsService;
}

export function useHierarchyService(): HierarchyService {
  return useServices().hierarchyService;
}

export function useUsersService(): UsersService {
  return useServices().usersService;
}

export function useRolesService(): RolesService {
  return useServices().rolesService;
}

export function useWorkersService(): WorkersService {
  return useServices().workersService;
}

export function useTrainingService(): TrainingService {
  return useServices().trainingService;
}

export function useAttendanceService(): AttendanceService {
  return useServices().attendanceService;
}
