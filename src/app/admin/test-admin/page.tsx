'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function TestAdminPage() {
  const [testResults, setTestResults] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  const runTest = async (testName: string, testFunction: () => Promise<any>) => {
    setIsLoading(true);
    try {
      const result = await testFunction();
      setTestResults(prev => ({
        ...prev,
        [testName]: { status: 'success', data: result }
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [testName]: { status: 'error', error: error.message }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const testAPI = async () => {
    const response = await fetch('/api/admin/test');
    return await response.json();
  };

  const testLogin = async () => {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'password',
        secretKey: 'admin_secret_2024'
      })
    });
    return await response.json();
  };

  const testVerify = async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) throw new Error('No token found');
    
    const response = await fetch('/api/admin/verify', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await response.json();
  };

  const runAllTests = async () => {
    await runTest('API Test', testAPI);
    await runTest('Login Test', testLogin);
    await runTest('Verify Test', testVerify);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Admin Panel Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex space-x-4">
              <Button onClick={() => runTest('API Test', testAPI)} disabled={isLoading}>
                Test API
              </Button>
              <Button onClick={() => runTest('Login Test', testLogin)} disabled={isLoading}>
                Test Login
              </Button>
              <Button onClick={() => runTest('Verify Test', testVerify)} disabled={isLoading}>
                Test Verify
              </Button>
              <Button onClick={runAllTests} disabled={isLoading}>
                Run All Tests
              </Button>
            </div>

            {isLoading && (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="mr-2">Running tests...</span>
              </div>
            )}

            <div className="space-y-4">
              {Object.entries(testResults).map(([testName, result]) => (
                <Alert key={testName} variant={result.status === 'success' ? 'default' : 'destructive'}>
                  <div className="flex items-center">
                    {result.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <div className="mr-2">
                      <h4 className="font-medium">{testName}</h4>
                      <p className="text-sm text-gray-600">
                        {result.status === 'success' ? 'Success' : 'Failed'}
                      </p>
                    </div>
                  </div>
                  <AlertDescription className="mt-2">
                    <pre className="whitespace-pre-wrap text-xs">
                      {JSON.stringify(result.data || result.error, null, 2)}
                    </pre>
                  </AlertDescription>
                </Alert>
              ))}
            </div>

            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Admin Credentials:</h3>
              <div className="text-sm text-blue-800 space-y-1">
                <p><strong>Username:</strong> admin</p>
                <p><strong>Password:</strong> password</p>
                <p><strong>Secret Key:</strong> admin_secret_2024</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
