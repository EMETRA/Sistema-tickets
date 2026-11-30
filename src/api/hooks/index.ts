export { useLogin, type LoginState } from './useLogin';
export { useGetTickets } from './useGetTickets';
export { useTicketsByRole } from './useTicketsByRole';

// Home hooks
export { useGetUser } from './useGetUser';
export { useGetMyStats } from './useGetMyStats';
export { useGetAppsCatalog } from './useGetAppsCatalog';
export { useGetUsers } from './useGetUsers';
export { useGetUserById } from './useGetUserById';

// Technician hooks
export { useGetTechnicianEvents } from './useGetTechnicianEvents';
export { useGetTechnicianLastTickets } from './useGetTechnicianLastTickets';
export { useGetTechnicianStats } from './useGetTechnicianStats';
export { useGetMyActivity } from './useGetMyActivity';

// Catalogs hooks - Categories, Priorities, Statuses

// Admin Dashboard hooks
export { useGetAdminDashboardStats, type AdminDashboardStatsOptions } from './useGetAdminDashboardStats';
export { useGetUserPerformance, type UserPerformanceOptions } from './useGetUserPerformance';
export { useGetTeamMembers } from './useGetTeamMembers';
export { useGetLastTicket } from './useGetLastTicket';
export { useGetLastMovements } from './useGetLastMovements';

// Configuration hooks

// MOD04 - Reporte VISA Nómina hooks
export { useGetVisaNominaExportExcel } from './useGetVisaNominaExportExcel';

// MOD05 - Reporte RRHH hooks
export { useGetReporteRhCamposDisponibles } from './useGetReporteRhCamposDisponibles';
export { useGetReporteRhEstatusOpciones } from './useGetReporteRhEstatusOpciones';
export { useGetReporteRhExportExcel } from './useGetReporteRhExportExcel';

// MOD06 - Funciones por usuario
export { useGetFuncionesPorUsuarioAplicaciones } from './useGetFuncionesPorUsuarioAplicaciones';
export { useGetFuncionesPorUsuarioEmpresas } from './useGetFuncionesPorUsuarioEmpresas';
export { useGetFuncionesPorUsuarioUsuarios } from './useGetFuncionesPorUsuarioUsuarios';
export { useGetFuncionesPorUsuarioPermisos } from './useGetFuncionesPorUsuarioPermisos';

// MOD07 - Manuales hooks
export { useGetManualesCategorias } from './useGetManualesCategorias';
export { useGetManualesAgrupados } from './useGetManualesAgrupados';

// RBAC hooks

// Tickets hooks - Details, Comments, History, Attachments, Tags, Messages
export { useGetTicketById } from './useGetTicketById';
export { useGetTicketsByUserId } from './useGetTicketsByUserId';
export { useGetTicketHistory } from './useGetTicketHistory';
export { useGetTicketAttachments } from './useGetTicketAttachments';
export { useGetTicketMessages } from './useGetTicketMessages';

// Tickets hooks - Mutations
export { useCreateTicket } from './useCreateTicket';
export { useUpdateTicket } from './useUpdateTicket';
export { useSendTicketMessage } from './useSendTicketMessage';

// Tickets hooks - Mutations - Tags

// Tickets hooks - Catalogs
export { useGetTicketTagCatalog } from './useGetTicketTagCatalog';

///////// APPS HOOKS //////////

// MOD10 - Apps hooks
export { useSendEmailNotification } from './useSendEmailNotification';

// PROC01 - Apps hooks

// COM03 - Apps hooks
export { useGetNoticias } from './useGetNoticias';
export { useGetNoticia } from './useGetNoticia';
export { useGetCategoriasNoticia } from './useGetCategoriasNoticia';
export { useGetEtiquetasNoticia } from './useGetEtiquetasNoticia';
export { useGuardarNoticia } from './useGuardarNoticia';
export { useArchivarNoticia } from './useArchivarNoticia';
export { useRestaurarNoticia } from './useRestaurarNoticia';
export { useGetPermisosNoticias } from './useGetPermisosNoticias';

// Consulta Vehículos SAT - Apps hooks
export { useConsultaVehiculoMuni } from './useConsultaVehiculoMuni';
