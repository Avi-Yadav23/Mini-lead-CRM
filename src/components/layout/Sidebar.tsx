'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Columns, Settings } from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();

  const isLeads = pathname.startsWith('/leads');
  const isBoard = pathname.startsWith('/board');

  return (
    <div className="group w-[56px] hover:w-[220px] bg-[var(--color-surface)] border-r border-[var(--color-border)] h-screen shrink-0 transition-[width] duration-200 ease-in-out flex flex-col fixed left-0 top-0 z-50 overflow-hidden">
      <div className="h-16 flex items-center px-[18px] shrink-0 border-b border-[var(--color-border)]">
        <div className="w-5 h-5 rounded-[4px] bg-gradient-to-r from-[#00D4FF] to-[#7C3AED] shrink-0" />
        <span className="font-medium text-[var(--color-primary-text)] ml-4 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          Superleap
        </span>
      </div>
      
      <nav className="flex-1 py-4 flex flex-col gap-2 px-2">
        <Link 
          href="/leads"
          className={`flex items-center h-10 px-2 rounded-lg transition-colors whitespace-nowrap ${
            isLeads 
              ? 'bg-[rgba(0,212,255,0.08)] text-[var(--color-accent-cyan)]' 
              : 'text-[var(--color-tertiary-text)] hover:bg-[var(--color-hover)] hover:text-[var(--color-primary-text)]'
          }`}
        >
          <Users className="w-5 h-5 shrink-0" />
          <span className="ml-4 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">Leads</span>
        </Link>
        
        <Link 
          href="/board"
          className={`flex items-center h-10 px-2 rounded-lg transition-colors whitespace-nowrap ${
            isBoard 
              ? 'bg-[rgba(0,212,255,0.08)] text-[var(--color-accent-cyan)]' 
              : 'text-[var(--color-tertiary-text)] hover:bg-[var(--color-hover)] hover:text-[var(--color-primary-text)]'
          }`}
        >
          <Columns className="w-5 h-5 shrink-0" />
          <span className="ml-4 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">Board</span>
        </Link>
      </nav>

      <div className="p-2 mb-4">
        <button className="flex items-center h-10 px-2 rounded-lg transition-colors whitespace-nowrap text-[var(--color-tertiary-text)] hover:bg-[var(--color-hover)] hover:text-[var(--color-primary-text)] w-full">
          <Settings className="w-5 h-5 shrink-0" />
          <span className="ml-4 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">Settings</span>
        </button>
      </div>
    </div>
  );
}
