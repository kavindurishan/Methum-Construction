"use client";

import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export default function StudioPage() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;

  if (!projectId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4">
          <h1 className="text-2xl font-bold text-amber-400">
            Sanity Studio Setup Required
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            To activate the Admin Panel, add your Sanity Project ID to{" "}
            <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300">
              .env.local
            </code>{" "}
            and your Vercel Environment Variables:
          </p>
          <pre className="bg-slate-950 p-4 rounded-lg text-xs text-emerald-400 overflow-x-auto">
{`NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production`}
          </pre>
        </div>
      </div>
    );
  }

  return <NextStudio config={config} />;
}
