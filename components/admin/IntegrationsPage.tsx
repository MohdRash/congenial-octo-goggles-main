
import React from 'react';
import Card from '../ui/Card';
import { SparklesIcon } from '../ui/Icons';

const IntegrationsPage: React.FC = () => {
    const isGeminiConnected = !!process.env.API_KEY;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Core Service Integrations</h1>
            <p className="text-slate-600">This page shows the status of real, third-party services required for the app to function fully.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card>
                    <div className="flex items-center mb-3">
                         <SparklesIcon className="w-8 h-8 mr-3 text-indigo-600"/>
                        <h2 className="text-xl font-bold">Gemini AI API</h2>
                    </div>
                    <p className="text-sm text-slate-600 mb-4">Powers all AI features, including deal analysis, email suggestions, and insights.</p>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="font-semibold">Status</span>
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${isGeminiConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {isGeminiConnected ? 'Connected' : 'Not Configured'}
                        </span>
                    </div>
                     {!isGeminiConnected && (
                        <div className="mt-4 p-3 bg-amber-50 border-l-4 border-amber-400 rounded-r-lg text-sm text-amber-800">
                            <strong>Action Required:</strong> To enable AI features, the application must be run with an `API_KEY` environment variable. See the System Config page for details.
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default IntegrationsPage;
