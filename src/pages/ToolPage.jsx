import React from 'react';
import { useLocation } from 'react-router-dom';
import { Clock3 } from 'lucide-react';
import CalculatorLayout from '../components/CalculatorLayout';
import { tools } from '../data/tools';

// Shared fallback for the existing calculator scaffold modules.
// New calculators use their own dedicated components and routes.
export default function ToolPage() {
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  const tool = tools.find((item) => item.slug === slug);

  return (
    <CalculatorLayout
      title={tool?.name || 'Calculator'}
      description={tool?.description || 'A CalcHub India utility tool.'}
    >
      <section className="card mx-auto max-w-2xl p-6 text-center sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Clock3 size={26} />
        </span>
        <h2 className="mt-4 text-xl font-bold">Calculator coming soon</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          This tool is listed in CalcHub India, but its calculator functionality has not been implemented yet.
          We are keeping this page as a placeholder until its dedicated calculator is ready.
        </p>
      </section>
    </CalculatorLayout>
  );
}
