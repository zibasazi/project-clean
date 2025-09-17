import { Suspense } from 'react';
import { FinalIntegrationDashboard } from '@/components/ui-ux/final-integration-dashboard';

function FinalIntegrationPageContent() {
  return (
    <div className="container mx-auto py-8">
      <FinalIntegrationDashboard />
    </div>
  );
}

export default function FinalIntegrationPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        <span className="ml-2">Loading final integration dashboard...</span>
      </div>
    }>
      <FinalIntegrationPageContent />
    </Suspense>
  );
}
