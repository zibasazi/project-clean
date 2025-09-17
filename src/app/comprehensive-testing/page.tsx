import { Suspense } from 'react';
import { ComprehensiveTestingDashboard } from '@/components/ui-ux/comprehensive-testing-dashboard';

function ComprehensiveTestingPageContent() {
  return (
    <div className="container mx-auto py-8">
      <ComprehensiveTestingDashboard />
    </div>
  );
}

export default function ComprehensiveTestingPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        <span className="ml-2">Loading comprehensive testing dashboard...</span>
      </div>
    }>
      <ComprehensiveTestingPageContent />
    </Suspense>
  );
}
