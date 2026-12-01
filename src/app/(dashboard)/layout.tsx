import { HrNotificationsProvider } from "@/compartido/plataforma/hr-notifications";
import { SystemLayout } from "@/components/templates/SystemLayout";
import { PlatformProvider } from "@/compartido/plataforma/context";
import { QueryProvider } from "@/compartido/plataforma/query";
import { AppsCatalogProvider } from "@/compartido/contexto/AppsCatalogContext";
import { RuntimeIncidents } from "@/compartido/observabilidad/RuntimeIncidents";
import { WorkspaceViewProvider } from "@/compartido/plataforma/presentation-context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <QueryProvider>
            <PlatformProvider>
                <WorkspaceViewProvider>
                    <RuntimeIncidents />
                    <AppsCatalogProvider>
                        <HrNotificationsProvider>
                            <SystemLayout>{children}</SystemLayout>
                        </HrNotificationsProvider>
                    </AppsCatalogProvider>
                </WorkspaceViewProvider>
            </PlatformProvider>
        </QueryProvider>
    );
}
